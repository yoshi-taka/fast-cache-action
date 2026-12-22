"use strict";

// Generic host fingerprint for benchmark runs. It never reads serials, UUIDs,
// MAC addresses, hostnames or cloud metadata credentials. Linux prefers
// lscpu/findmnt/lsblk with /proc and /sys fallbacks; macOS uses built-in tools.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const linux = process.platform === "linux";
const mac = process.platform === "darwin";
// Azure's chassis asset tag: compared only, never printed.
const AZURE_ASSET_TAG = "7783-7084-3265-9085-8269-3286-77";
const text = (file, limit = 65536) => {
  try {
    return fs.readFileSync(file, "utf8").slice(0, limit).trim();
  } catch {
    return null;
  }
};
const lines = (file) => text(file)?.split("\n") ?? [];
const exists = (file) => {
  try {
    fs.accessSync(file);
    return true;
  } catch {
    return false;
  }
};
const run = (name, args) => {
  try {
    return execFileSync(name, args, {
      encoding: "utf8",
      timeout: 5000,
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
};
const json = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};
const realpath = (target) => {
  try {
    return fs.realpathSync(target);
  } catch {
    return path.resolve(target);
  }
};
const within = (target, mount) =>
  mount === "/" || target === mount || target.startsWith(mount + "/");
const number = (value) => {
  const match = value && /^-?\d+/.exec(value);
  return match ? Number(match[0]) : null;
};
function cgroup() {
  const entries = lines("/proc/self/cgroup");
  const v2 =
    entries.some((line) => line.startsWith("0::")) ||
    exists("/sys/fs/cgroup/cgroup.controllers");
  const relative =
    (
      entries.find((line) =>
        v2 ? line.startsWith("0::") : /:.*cpu/.test(line),
      ) || "0::/"
    )
      .split(":")
      .slice(2)
      .join(":") || "/";
  const read = (controller, file) => {
    const base = v2 ? "/sys/fs/cgroup" : `/sys/fs/cgroup/${controller}`;
    return text(path.join(base, relative, file)) ?? text(path.join(base, file));
  };
  const value = (controller, file) => number(read(controller, file));
  const raw = v2 ? read("cpu", "cpu.max") : null;
  const [q, p] = raw ? raw.split(/\s+/) : [];
  let quota = v2
    ? q === "max"
      ? null
      : Number(q) || null
    : value("cpu", "cpu.cfs_quota_us");
  const period = v2 ? Number(p) || null : value("cpu", "cpu.cfs_period_us");
  const unlimited = v2
    ? raw
      ? q === "max"
      : null
    : quota !== null
      ? quota < 0
      : null;
  if (quota !== null && quota < 0) quota = null;
  const limit = (bytes) =>
    bytes === null || bytes < 0 || bytes >= 2 ** 60 ? null : bytes;
  return {
    version: v2 ? 2 : entries.length ? 1 : null,
    cpu: {
      quotaMicros: quota,
      periodMicros: period,
      unlimited,
      quotaCpus:
        quota && period ? Math.round((quota / period) * 100) / 100 : null,
      cpuset:
        read("cpu", v2 ? "cpuset.cpus.effective" : "cpuset.cpus") ??
        read("cpuset", "cpuset.cpus"),
    },
    memory: {
      limitBytes: limit(
        v2
          ? value("memory", "memory.max")
          : value("memory", "memory.limit_in_bytes"),
      ),
      swapLimitBytes: limit(
        v2
          ? value("memory", "memory.swap.max")
          : value("memory", "memory.memsw.limit_in_bytes"),
      ),
      currentBytes: v2
        ? value("memory", "memory.current")
        : value("memory", "memory.usage_in_bytes"),
    },
  };
}
function cpu(cg) {
  const cpus = os.cpus();
  const result = {
    model: cpus[0]?.model?.trim() || null,
    vendor: null,
    logical: cpus.length || null,
    physical: null,
    affinity: os.availableParallelism(),
    cgroup: cg.cpu,
  };
  if (linux) {
    const fields = new Map(
      (json(run("lscpu", ["-J"]))?.lscpu ?? []).map((item) => [
        String(item.field).replace(/:$/, ""),
        item.data,
      ]),
    );
    result.model = fields.get("Model name") || result.model;
    result.vendor = fields.get("Vendor ID") || null;
    result.logical = Number(fields.get("CPU(s)")) || result.logical;
    result.physical =
      Number(fields.get("Core(s) per socket")) *
        Number(fields.get("Socket(s)")) || null;
    const info = text("/proc/cpuinfo") || "";
    result.model ||= /^model name\s*:\s*(.+)$/m.exec(info)?.[1].trim() || null;
    result.vendor ||= /^vendor_id\s*:\s*(.+)$/m.exec(info)?.[1].trim() || null;
    const pairs = new Set();
    for (const block of info.split(/\n\s*\n/)) {
      const pkg = /^physical id\s*:\s*(\d+)/m.exec(block),
        core = /^core id\s*:\s*(\d+)/m.exec(block);
      if (pkg && core) pairs.add(`${pkg[1]}:${core[1]}`);
    }
    result.physical ||= pairs.size || null;
  } else if (mac) {
    result.vendor =
      process.arch === "arm64"
        ? "Apple"
        : run("sysctl", ["-n", "machdep.cpu.vendor"]);
    result.model =
      run("sysctl", ["-n", "machdep.cpu.brand_string"]) || result.model;
    result.physical = Number(run("sysctl", ["-n", "hw.physicalcpu"])) || null;
  }
  return result;
}
function memory(cg) {
  const info = {};
  for (const line of lines("/proc/meminfo")) {
    const match = /^(\w+):\s+(\d+)/.exec(line);
    if (match) info[match[1]] = Number(match[2]) * 1024;
  }
  return {
    totalBytes: info.MemTotal ?? os.totalmem(),
    availableBytes: info.MemAvailable ?? null,
    swapTotalBytes: info.SwapTotal ?? null,
    cgroupLimitBytes: cg.memory.limitBytes,
    cgroupSwapLimitBytes: cg.memory.swapLimitBytes,
    cgroupCurrentBytes: cg.memory.currentBytes,
  };
}

function virtualization() {
  const dmi = linux
    ? {
        sysVendor: text("/sys/class/dmi/id/sys_vendor", 512),
        productName: text("/sys/class/dmi/id/product_name", 512),
      }
    : null;
  const hintText = dmi
    ? [dmi.sysVendor, dmi.productName].filter(Boolean).join(" ")
    : "";
  const vm = {
    hint: dmi
      ? /microsoft|hyper-v|amazon|google|qemu|kvm|vmware|xen|virtualbox|bochs|parallels|openstack|virtual machine/i.test(
          hintText,
        )
      : null,
    dmi,
  };
  const cloud = { name: null, evidence: [] };
  if (dmi) {
    const all = `${dmi.sysVendor || ""} ${dmi.productName || ""}`;
    if (text("/sys/class/dmi/id/chassis_asset_tag", 512) === AZURE_ASSET_TAG) {
      cloud.name = "azure";
      cloud.evidence.push("dmi-chassis-asset-tag");
    } else if (/google/i.test(all)) {
      cloud.name = "gcp";
      cloud.evidence.push(
        /google/i.test(dmi.sysVendor || "")
          ? "dmi-sys-vendor"
          : "dmi-product-name",
      );
    } else if (/amazon/i.test(all)) {
      cloud.name = "aws";
      cloud.evidence.push(
        /amazon/i.test(dmi.sysVendor || "")
          ? "dmi-sys-vendor"
          : "dmi-product-name",
      );
    }
  }
  return { vm, cloud };
}

function diskInfo(majorMinor) {
  if (!majorMinor) return null;
  const data = json(
    run("lsblk", ["-J", "-o", "NAME,MAJ:MIN,TYPE,MODEL,ROTA,VENDOR"]),
  );
  const found = [];
  const visit = (node, ancestors) => {
    const chain = [...ancestors, node];
    if ((node["maj:min"] || node["MAJ:MIN"]) === majorMinor)
      found.push(
        ...chain.filter(
          (item) => item.type === "disk" && (item.model || item.vendor),
        ),
      );
    for (const child of node.children || []) visit(child, chain);
  };
  for (const node of data?.blockdevices || []) visit(node, []);
  const all = (key) => [
    ...new Set(found.map((item) => item[key]).filter(Boolean)),
  ];
  return found.length
    ? {
        disk: all("name").join("+") || null,
        diskModel: all("model").join(" + ") || null,
        diskVendor: all("vendor").join(" + ") || null,
        rotational: found.some(
          (item) => item.rota === true || item.rota === "1",
        ),
      }
    : null;
}
function linuxWorkspace(target) {
  const result = {
    path: target,
    mountPoint: null,
    fsType: null,
    device: null,
    disk: null,
    diskModel: null,
    diskVendor: null,
    rotational: null,
  };
  const item = json(
    run("findmnt", ["-J", "-T", target, "-o", "TARGET,SOURCE,FSTYPE,MAJ:MIN"]),
  )?.filesystems?.[0];
  let majorMinor = item ? item["maj:min"] || item["MAJ:MIN"] : null;
  if (item)
    Object.assign(result, {
      mountPoint: item.target,
      device: item.source,
      fsType: item.fstype,
    });
  else
    for (const line of lines("/proc/self/mountinfo")) {
      const [left, right] = line.split(" - ");
      if (!right) continue;
      const fields = left.split(" "),
        mount = fields[4].replace(/\\([0-7]{3})/g, (_, octal) =>
          String.fromCharCode(parseInt(octal, 8)),
        );
      if (
        !within(target, mount) ||
        (result.mountPoint && mount.length <= result.mountPoint.length)
      )
        continue;
      majorMinor = fields[2];
      Object.assign(result, {
        mountPoint: mount,
        device: right.split(" ")[1],
        fsType: right.split(" ")[0],
      });
    }
  Object.assign(result, diskInfo(majorMinor) || {});
  return result;
}
function macWorkspace(target) {
  const result = {
    path: target,
    mountPoint: null,
    fsType: null,
    device: null,
    disk: null,
    diskModel: null,
    diskVendor: null,
    rotational: null,
  };
  for (const line of (run("mount", []) || "").split("\n")) {
    const match = /^(.+) on (.+) \(([^,)]+)/.exec(line);
    if (
      !match ||
      !within(target, match[2]) ||
      (result.mountPoint && match[2].length <= result.mountPoint.length)
    )
      continue;
    Object.assign(result, {
      device: match[1],
      mountPoint: match[2],
      fsType: match[3],
    });
  }
  const whole = result.device && /^\/dev\/(disk\d+)/.exec(result.device);
  for (const device of [result.device, whole ? `/dev/${whole[1]}` : null]) {
    const model =
      device &&
      /Device \/ Media Name:\s*(.+)/.exec(
        run("diskutil", ["info", device]) || "",
      );
    if (model) {
      result.diskModel = model[1].trim();
      break;
    }
  }
  return result;
}
function workspace(dir) {
  const target = realpath(dir);
  if (linux) return linuxWorkspace(target);
  if (mac) return macWorkspace(target);
  return {
    path: target,
    mountPoint: null,
    fsType: null,
    device: null,
    disk: null,
    diskModel: null,
    diskVendor: null,
    rotational: null,
  };
}

function distro() {
  if (linux)
    return (
      /^PRETTY_NAME="?([^"\n]+)/m.exec(text("/etc/os-release") || "")?.[1] ??
      null
    );
  const plist = mac
    ? text("/System/Library/CoreServices/SystemVersion.plist") || ""
    : "";
  const value = (key) =>
    new RegExp(`<key>${key}</key>\\s*<string>([^<]+)</string>`).exec(
      plist,
    )?.[1];
  return mac
    ? [value("ProductName") || "macOS", value("ProductVersion")]
        .filter(Boolean)
        .join(" ")
    : null;
}
function collectHost(options = {}) {
  const cg = cgroup();
  const { vm, cloud } = virtualization();
  return {
    schema: 1,
    generatedAt: new Date().toISOString(),
    platform: {
      os: process.platform,
      arch: process.arch,
      machine: typeof os.machine === "function" ? os.machine() : null,
    },
    kernel: { type: os.type(), release: os.release(), version: os.version() },
    image: {
      os: process.env.ImageOS || null,
      version: process.env.ImageVersion || null,
      distro: distro(),
    },
    cpu: cpu(cg),
    memory: memory(cg),
    cgroup: { version: cg.version },
    vm,
    cloud,
    workspace: workspace(options.dir || process.cwd()),
  };
}
function formatBytes(value) {
  if (value === null || value === undefined) return "unknown";
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  let size = value,
    unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  return `${size.toFixed(unit ? 1 : 0)} ${units[unit]}`;
}

function formatHost(host) {
  const { cpu, vm, workspace: ws, image, cloud, memory } = host;
  const label = [image.os, image.version, image.distro]
    .filter(Boolean)
    .join(" ");
  const dmi = vm.dmi
    ? [vm.dmi.sysVendor, vm.dmi.productName].filter(Boolean).join(" / ")
    : "";
  return [
    `host: ${host.platform.os} ${host.platform.arch} kernel ${host.kernel.release}${label ? ` (${label})` : ""}`,
    `cpu: ${cpu.model || "unknown"}${cpu.vendor ? ` [${cpu.vendor}]` : ""} ${cpu.logical} logical / ${cpu.physical ?? "?"} physical, affinity ${cpu.affinity}, cgroup quota ${cpu.cgroup.quotaCpus ?? "none"}${cpu.cgroup.cpuset ? ` cpuset ${cpu.cgroup.cpuset}` : ""}`,
    `memory: ${formatBytes(memory.totalBytes)} total, ${formatBytes(memory.availableBytes)} available, cgroup limit ${memory.cgroupLimitBytes === null ? "none" : formatBytes(memory.cgroupLimitBytes)}`,
    `vm: ${vm.hint === null ? "unknown" : vm.hint ? "yes" : "no"}${dmi ? ` [${dmi}]` : ""}, cloud ${cloud.name || "unknown"}${cloud.evidence.length ? ` [${cloud.evidence.join(", ")}]` : ""}`,
    `workspace: ${ws.path} on ${ws.fsType || "unknown"} (${ws.device || "unknown"}${ws.diskModel ? `, ${ws.diskModel}` : ""}) at ${ws.mountPoint || "unknown"}`,
  ].join("\n");
}

function recordHost(options = {}) {
  const host = collectHost(options);
  const outFile = path.resolve(
    options.outFile || path.join(options.dir || process.cwd(), "host.json"),
  );
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(host, null, 2) + "\n");
  console.log(formatHost(host));
  console.log(`host fingerprint: ${outFile}`);
  return host;
}

function main(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index++) {
    if (argv[index] === "--dir") options.dir = argv[++index];
    else if (argv[index] === "--out") options.outFile = argv[++index];
    else throw new Error(`unknown argument: ${argv[index]}`);
  }
  recordHost(options);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`host: ${error.message}`);
    process.exitCode = 1;
  }
}
module.exports = { collectHost, recordHost, formatHost };
