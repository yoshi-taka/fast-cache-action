---------------- MODULE TarParser ----------------
\* A byte-accounting model of the streaming tar parser.
\*
\* Abstract bytes arrive in arbitrary chunks. The parser must consume:
\*   header 512, then exactly `size` data bytes, then padding bytes,
\* before it may treat the next 512 bytes as another header.
\*
\* Safety properties checked by TLC:
\*   - fed + avail = total (no byte is lost or consumed twice)
\*   - when phase = header, fed is block aligned
\*   - data never exceeds the declared entry size
\*   - padding is always in [0, 511]
\*   - done is terminal
\*
EXTENDS Naturals, TLC

CONSTANTS MaxInput, MaxChunk, EntrySizes

ASSUME MaxInput \in Nat /\ MaxChunk \in Nat /\ MaxChunk > 0
ASSUME \A s \in EntrySizes : s \in Nat

VARIABLES phase, avail, remaining, padding, entrySize, fed, total, entries, truncated

Phases == {"header", "data", "padding", "done"}

Padding(s) == (512 - (s % 512)) % 512

vars == <<phase, avail, remaining, padding, entrySize, fed, total, entries, truncated>>

Init ==
  /\ phase = "header"
  /\ avail = 0
  /\ remaining = 0
  /\ padding = 0
  /\ entrySize = 0
  /\ fed = 0
  /\ total = 0
  /\ entries = 0
  /\ truncated = FALSE

Feed(n) ==
  /\ n \in 0..MaxChunk
  /\ phase /= "done"
  /\ avail + n <= MaxInput
  /\ avail' = avail + n
  /\ total' = total + n
  /\ UNCHANGED <<phase, remaining, padding, entrySize, fed, entries, truncated>>

Header ==
  /\ phase = "header"
  /\ avail >= 512
  /\ \E s \in EntrySizes :
       /\ entries' = entries + 1
       /\ entrySize' = s
       /\ remaining' = s
       /\ padding' = Padding(s)
       /\ phase' = IF s = 0 THEN (IF Padding(s) = 0 THEN "header" ELSE "padding") ELSE "data"
       /\ avail' = avail - 512
       /\ fed' = fed + 512
       /\ UNCHANGED <<total, truncated>>

Data ==
  /\ phase = "data"
  /\ remaining > 0
  /\ avail > 0
  /\ \E n \in 1..(IF avail < MaxChunk THEN avail ELSE MaxChunk) :
       /\ n <= remaining
       /\ remaining' = remaining - n
       /\ avail' = avail - n
       /\ fed' = fed + n
       /\ phase' = IF remaining - n = 0
                    THEN (IF padding = 0 THEN "header" ELSE "padding")
                    ELSE "data"
       /\ UNCHANGED <<entrySize, padding, total, entries, truncated>>

Pad ==
  /\ phase = "padding"
  /\ padding > 0
  /\ avail > 0
  /\ \E n \in 1..(IF avail < MaxChunk THEN avail ELSE MaxChunk) :
       /\ n <= padding
       /\ padding' = padding - n
       /\ avail' = avail - n
       /\ fed' = fed + n
       /\ phase' = IF padding - n = 0 THEN "header" ELSE "padding"
       /\ UNCHANGED <<remaining, entrySize, total, entries, truncated>>

\* A complete archive ends on a header boundary with no bytes left.
Finish ==
  /\ phase = "header"
  /\ avail = 0
  /\ phase' = "done"
  /\ truncated' = FALSE
  /\ UNCHANGED <<avail, remaining, padding, entrySize, fed, total, entries>>

\* An incomplete archive can end anywhere else. The real implementation
\* reports a truncation error; the model records that fact.
Abort ==
  /\ phase /= "done"
  /\ avail = 0
  /\ ~(phase = "header" /\ avail = 0)
  /\ phase' = "done"
  /\ truncated' = TRUE
  /\ UNCHANGED <<avail, remaining, padding, entrySize, fed, total, entries>>

Next ==
  \/ \E n \in 0..MaxChunk : Feed(n)
  \/ Header
  \/ Data
  \/ Pad
  \/ Finish
  \/ Abort

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ phase \in Phases
  /\ avail \in Nat
  /\ remaining \in Nat
  /\ padding \in Nat
  /\ entrySize \in Nat
  /\ fed \in Nat
  /\ total \in Nat
  /\ entries \in Nat
  /\ truncated \in BOOLEAN

Safety ==
  /\ fed + avail = total
  /\ (phase = "header") => (fed % 512 = 0)
  /\ (phase = "data") => (remaining > 0 /\ remaining <= entrySize)
  /\ (phase = "padding") => (padding > 0 /\ padding < 512)
  /\ (phase = "done") => (avail = 0)
  /\ (phase = "done") => (remaining = 0 \/ truncated)

=============================================================================
