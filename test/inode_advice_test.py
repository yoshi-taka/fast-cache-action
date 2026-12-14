#!/usr/bin/env python3
"""Mock-only unit tests for src/cache/inodeAdvice.py.

No block device, filesystem metadata or privileged call is touched: every
test either exercises a pure parser or injects fakes for I/O.
"""

import importlib.util
import io
import os
import stat
import unittest
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
PATH = os.path.join(HERE, "..", "src", "cache", "inodeAdvice.py")
SPEC = importlib.util.spec_from_file_location("inode_advice", PATH)
advice = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(advice)


def header_text(**overrides):
    values = {
        "Block size": "4096",
        "Block count": "1048576",
        "Blocks per group": "32768",
        "Inodes per group": "8192",
        "Inode size": "256",
        "Flex block group size": "16",
    }
    values.update(overrides)
    return "".join(
        "%s: %s\n" % (key, value)
        for key, value in values.items()
        if value is not None
    )


def filesystem():
    return advice._header(header_text())


def group_rows(*rows):
    return "".join("%d:%d:1:2:3:4:%d\n" % row for row in rows)


class NumberTest(unittest.TestCase):
    def test_decimal_prefix(self):
        self.assertEqual(advice._number("4096 blocks"), 4096)
        self.assertEqual(advice._number(" 12"), None)
        self.assertEqual(advice._number(""), None)
        self.assertEqual(advice._number(None), None)


class HeaderTest(unittest.TestCase):
    def test_geometry_and_computed_inode_blocks(self):
        fs = filesystem()
        self.assertEqual(fs["size"], 4096)
        self.assertEqual(fs["count"], 1048576)
        self.assertEqual(fs["bpg"], 32768)
        self.assertEqual(fs["ipg"], 8192)
        self.assertEqual(fs["itb"], (8192 * 256 + 4095) // 4096)
        self.assertEqual(fs["flex"], 16)

    def test_explicit_inode_blocks_and_unknown_flex(self):
        fs = advice._header(header_text(
            **{"Inode blocks per group": "600", "Flex block group size": "0"}))
        self.assertEqual(fs["itb"], 600)
        self.assertIsNone(fs["flex"])

    def test_missing_flex_is_unknown(self):
        fs = advice._header(header_text(**{"Flex block group size": None}))
        self.assertIsNone(fs["flex"])

    def test_rejects_invalid_geometry(self):
        for overrides in (
            {"Block size": "0"},
            {"Block size": "3000"},
            {"Block size": "131072"},
            {"Block count": "0"},
            {"Block count": None},
            {"Inodes per group": "0"},
            {"Inode size": "8192"},
            {"Inode size": None},
            {"Inode blocks per group": "99999"},
        ):
            with self.subTest(overrides=overrides):
                with self.assertRaises(ValueError):
                    advice._header(header_text(**overrides))


class GroupsTest(unittest.TestCase):
    def test_parses_table_starts_and_skips_header(self):
        text = (
            "group:block:super:gdt:bbitmap:ibitmap:itable\n"
            + group_rows((0, 0, 100), (1, 32768, 612))
        )
        self.assertEqual(advice._groups(text, filesystem()), {0: 100, 1: 612})

    def test_parses_range_and_negative_columns(self):
        # dumpe2fs -g prints the GDT as a block range and may print -1 for
        # columns that do not apply; only fields 0, 1 and 6 are integers.
        text = (
            "0:0:1:2-33:-1:-1:100\n"
            "1:32768:5:6-9:7:8:612\n"
        )
        self.assertEqual(advice._groups(text, filesystem()), {0: 100, 1: 612})

    def test_rejects_bad_metadata(self):
        fs = filesystem()
        cases = (
            "",
            group_rows((32, 0, 100)),
            group_rows((0, 0, 100), (0, 32768, 612)),
            group_rows((0, 0, fs["count"] - fs["itb"] + 1)),
            group_rows((0, fs["count"], 100)),
            "0:0:1:2:3:4:not-a-number\n",
            "0:0:1:2:3:4\n",
        )
        for text in cases:
            with self.subTest(text=text):
                with self.assertRaises(ValueError):
                    advice._groups(text, fs)


class MountInfoTest(unittest.TestCase):
    def test_root_filesystem(self):
        self.assertTrue(advice._root_ext4(
            "36 35 8:1 / / rw,relatime - ext4 /dev/sda1 rw\n"))
        self.assertFalse(advice._root_ext4(
            "36 35 8:1 / / rw,relatime - xfs /dev/sda1 rw\n"))
        self.assertFalse(advice._root_ext4(
            "36 35 8:1 / /home rw,relatime - ext4 /dev/sda1 rw\n"))
        self.assertFalse(advice._root_ext4("garbage without a separator\n"))
        self.assertFalse(advice._root_ext4(""))


class DeviceTest(unittest.TestCase):
    def _device_with(self, mode, rdev):
        root = mock.Mock(st_dev=os.makedev(8, 1))
        node = mock.Mock(st_mode=mode, st_rdev=rdev)
        with mock.patch.object(
                advice.os, "stat",
                side_effect=lambda path: root if path == "/" else node):
            return advice._device()

    def test_matching_block_node(self):
        self.assertEqual(
            self._device_with(stat.S_IFBLK | 0o600, os.makedev(8, 1)),
            "/dev/block/8:1")

    def test_rejects_mismatched_rdev(self):
        with self.assertRaises(ValueError):
            self._device_with(stat.S_IFBLK | 0o600, os.makedev(8, 2))

    def test_rejects_non_block_node(self):
        with self.assertRaises(ValueError):
            self._device_with(stat.S_IFREG | 0o600, os.makedev(8, 1))


class Dumpe2fsTest(unittest.TestCase):
    @staticmethod
    def _proc(code, out=b""):
        return mock.Mock(returncode=code, stdout=out)

    def test_fixed_command_minimal_env_and_decode(self):
        with mock.patch.object(
                advice.subprocess, "run",
                return_value=self._proc(0, b"Block size: 4096\n")) as run:
            self.assertEqual(
                advice._dumpe2fs("-h", "/dev/block/8:1"),
                "Block size: 4096\n")
        args, kwargs = run.call_args
        self.assertEqual(
            args[0], ["/usr/sbin/dumpe2fs", "-h", "/dev/block/8:1"])
        self.assertEqual(kwargs["env"], {"LC_ALL": "C"})
        self.assertEqual(kwargs["timeout"], advice.TIMEOUT)
        self.assertFalse(kwargs["check"])
        self.assertIs(kwargs["stdin"], advice.subprocess.DEVNULL)

    def test_nonzero_status_is_a_failure(self):
        with mock.patch.object(
                advice.subprocess, "run", return_value=self._proc(1)):
            with self.assertRaises(ValueError):
                advice._dumpe2fs("-g", "/dev/block/8:1")


class StdinGroupsTest(unittest.TestCase):
    def setUp(self):
        self.fs = {"ipg": 8192}
        self.tables = {0: 100, 1: 200, 5: 300}

    def groups(self, data):
        return list(
            advice._stdin_groups(io.BytesIO(data), self.fs, self.tables))

    def test_maps_dedups_and_ignores_invalid_lines(self):
        data = b"1\n8192\n8193\n8192\n0\n-1\nabc\n\n"
        self.assertEqual(self.groups(data), [0, 1])

    def test_whitespace_is_tolerated(self):
        self.assertEqual(self.groups(b"  8193  \r\n"), [1])

    def test_unknown_group_is_skipped(self):
        self.assertEqual(self.groups(b"%d\n" % (2 * 8192 + 1)), [])

    def test_line_limit(self):
        data = b"1\n" * advice.MAX_LINES + b"8193\n"
        self.assertEqual(self.groups(data), [0])

    def test_max_length_line_is_accepted(self):
        self.assertEqual(self.groups(b"0" * 31 + b"1\n"), [0])

    def test_oversized_line_stops_input(self):
        data = b"9" * (advice.MAX_LINE + 1) + b"\n8193\n"
        self.assertEqual(self.groups(data), [])


class StreamingTest(unittest.TestCase):
    def test_first_advice_happens_before_next_line_is_read(self):
        events = []

        class Stream:
            def __init__(self):
                self.lines = [b"1\n", b"8193\n"]

            def readline(self, limit):
                events.append("read")
                return self.lines.pop(0) if self.lines else b""

        def advise(fd, offset, length):
            events.append("advise")

        fs = {"ipg": 8192, "size": 4096, "itb": 1, "flex": None}
        tables = {0: 100, 1: 200}
        total = advice._advise(
            7, advice._stdin_groups(Stream(), fs, tables), tables, fs, advise)
        self.assertEqual(total, 2 * 4096)
        # Each group is advised before the generator asks for the next line.
        self.assertEqual(events, ["read", "advise", "read", "advise", "read"])


class AdviseTest(unittest.TestCase):
    FS = {"size": 4096, "itb": 1, "flex": 16}
    TABLES = {group: group * 100 for group in range(40)}

    def calls(self, groups, fs=None, tables=None):
        recorded = []

        def advise(fd, offset, length):
            recorded.append((fd, offset, length))

        total = advice._advise(
            7, groups, tables or self.TABLES, fs or self.FS, advise)
        return total, recorded

    def blocks(self, groups, **kwargs):
        _, recorded = self.calls(groups, **kwargs)
        return [offset // 4096 for _, offset, _ in recorded]

    def test_advises_current_and_next_inside_flex_group(self):
        self.assertEqual(self.blocks([14]), [1400, 1500])
        self.assertEqual(self.blocks([16]), [1600, 1700])

    def test_flex_group_boundary_keeps_only_current(self):
        self.assertEqual(self.blocks([15]), [1500])
        self.assertEqual(self.blocks([31]), [3100])

    def test_unknown_flex_advises_only_current(self):
        self.assertEqual(self.blocks([0], fs={"size": 4096, "itb": 1,
                                              "flex": None}), [0])

    def test_missing_next_group_is_skipped(self):
        self.assertEqual(self.blocks([0], tables={0: 0}), [0])

    def test_related_groups_are_advised_once(self):
        self.assertEqual(self.blocks([0, 1]), [0, 100, 200])

    def test_chunks_are_256k_and_cover_the_table(self):
        total, recorded = self.calls(
            [0], fs={"size": 4096, "itb": 100, "flex": None}, tables={0: 10})
        self.assertEqual([length for _, _, length in recorded],
                         [262144, 147456])
        self.assertEqual([offset for _, offset, _ in recorded],
                         [40960, 40960 + 262144])
        self.assertEqual(total, 409600)

    def test_total_is_capped(self):
        fs = {"size": 4096, "itb": 4096, "flex": None}
        tables = {group: group * 10000 for group in range(8)}
        total, recorded = self.calls(list(range(8)), fs=fs, tables=tables)
        self.assertEqual(total, advice.CAP)
        self.assertEqual(sum(length for _, _, length in recorded), advice.CAP)

    def test_advise_error_propagates(self):
        def failing(fd, offset, length):
            raise OSError

        with self.assertRaises(OSError):
            advice._advise(7, [0], {0: 0}, self.FS, failing)


class RunTest(unittest.TestCase):
    def test_wires_metadata_and_closes_device(self):
        fs = filesystem()
        tables = {0: 5}
        with mock.patch.object(advice, "_root_ext4", return_value=True), \
                mock.patch("builtins.open",
                           mock.mock_open(read_data="root mount")), \
                mock.patch.object(advice, "_device",
                                  return_value="/dev/block/8:1"), \
                mock.patch.object(advice, "_dumpe2fs",
                                  side_effect=["header", "groups"]) as dump, \
                mock.patch.object(advice, "_header", return_value=fs), \
                mock.patch.object(advice, "_groups", return_value=tables), \
                mock.patch.object(advice, "_stdin_groups",
                                  return_value=[0]), \
                mock.patch.object(advice.os, "open",
                                  return_value=7) as opened, \
                mock.patch.object(advice.os, "close") as closed, \
                mock.patch.object(advice, "_advise",
                                  return_value=42) as advised:
            self.assertEqual(advice._run(), 42)
        opened.assert_called_once_with(
            "/dev/block/8:1",
            advice.os.O_RDONLY | getattr(advice.os, "O_CLOEXEC", 0))
        closed.assert_called_once_with(7)
        self.assertEqual(dump.call_args_list, [
            mock.call("-h", "/dev/block/8:1"),
            mock.call("-g", "/dev/block/8:1"),
        ])
        advised.assert_called_once_with(7, [0], tables, fs)

    def test_non_ext4_root_fails_before_device_lookup(self):
        with mock.patch.object(advice, "_root_ext4", return_value=False), \
                mock.patch("builtins.open",
                           mock.mock_open(read_data="root mount")), \
                mock.patch.object(advice, "_device") as device:
            with self.assertRaises(ValueError):
                advice._run()
        device.assert_not_called()


class MainTest(unittest.TestCase):
    def test_success_prints_only_the_total(self):
        with mock.patch.object(advice, "_run", return_value=1234), \
                mock.patch.object(advice.signal, "signal") as signal_, \
                mock.patch.object(advice.signal, "alarm") as alarm, \
                mock.patch("builtins.print") as output:
            self.assertEqual(advice.main(), 0)
        output.assert_called_once_with(1234)
        signal_.assert_called_once()
        alarm.assert_called_once_with(advice.RUNTIME)

    def test_failure_is_silent_and_nonzero(self):
        with mock.patch.object(advice, "_run", side_effect=OSError), \
                mock.patch.object(advice.signal, "signal"), \
                mock.patch.object(advice.signal, "alarm"), \
                mock.patch("builtins.print") as output:
            self.assertEqual(advice.main(), 1)
        output.assert_not_called()


if __name__ == "__main__":
    unittest.main()
