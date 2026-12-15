---------------- MODULE RangeWindow ----------------
\* Model of the bounded parallel ranged download (src/cache/ranges.ts).
\*
\* Blocks 0..Blocks-1 of one blob are requested within a window of at most
\* Window in-flight requests. Responses may complete out of order, but blocks
\* are delivered to the consumer strictly in order. The signed blob can change
\* between requests (a new version); every response carries the version that
\* was current when it was requested. A response whose version differs from
\* the first delivered block fails the download (fail closed) instead of
\* splicing two blobs together.
\*
\* Checked invariants:
\*   - delivered blocks are always the prefix 0..consumed-1
\*   - every delivered block has the version of the first delivered block
\*   - after a failure nothing else is delivered
\*   - the window bound holds

EXTENDS Integers, FiniteSets, TLC

CONSTANTS Blocks, Window

ASSUME Blocks \in Nat /\ Window \in Nat /\ Window > 0

VARIABLES blobVersion, requested, inFlight, versionAtRequest, completed,
          consumed, firstVersion, failed, failedAt

vars == <<blobVersion, requested, inFlight, versionAtRequest, completed,
         consumed, firstVersion, failed, failedAt>>

Indexes == 0..Blocks-1

Init ==
  /\ blobVersion = 0
  /\ requested = {}
  /\ inFlight = {}
  /\ versionAtRequest = [i \in Indexes |-> 0]
  /\ completed = [i \in Indexes |-> -1]
  /\ consumed = 0
  /\ firstVersion = -1
  /\ failed = FALSE
  /\ failedAt = -1

\* Ask for the next block while the window has room. The version is fixed
\* when the request starts; a later change affects only later requests.
Request(i) ==
  /\ ~failed
  /\ i \in Indexes
  /\ i \notin requested
  /\ Cardinality(inFlight) < Window
  /\ versionAtRequest' = [versionAtRequest EXCEPT ![i] = blobVersion]
  /\ requested' = requested \union {i}
  /\ inFlight' = inFlight \union {i}
  /\ UNCHANGED <<blobVersion, completed, consumed, firstVersion, failed, failedAt>>

\* The blob is replaced between requests.
ChangeBlob ==
  /\ blobVersion = 0
  /\ blobVersion' = 1
  /\ UNCHANGED <<requested, inFlight, versionAtRequest, completed, consumed,
                 firstVersion, failed, failedAt>>

\* A response arrives with the version recorded at request time.
Complete(i) ==
  /\ ~failed
  /\ i \in inFlight
  /\ LET v == versionAtRequest[i] IN
     /\ inFlight' = inFlight \ {i}
     /\ completed' = [completed EXCEPT ![i] = v]
     /\ IF firstVersion = -1
        THEN /\ firstVersion' = v
             /\ failed' = FALSE
             /\ failedAt' = failedAt
        ELSE IF v = firstVersion
             THEN /\ firstVersion' = firstVersion
                  /\ failed' = FALSE
                  /\ failedAt' = failedAt
             ELSE /\ firstVersion' = firstVersion
                  /\ failed' = TRUE
                  /\ failedAt' = consumed
     /\ UNCHANGED <<blobVersion, requested, versionAtRequest, consumed>>

\* Deliver the next block in order. A failed download never delivers again.
Consume ==
  /\ ~failed
  /\ consumed < Blocks
  /\ completed[consumed] /= -1
  /\ consumed' = consumed + 1
  /\ UNCHANGED <<blobVersion, requested, inFlight, versionAtRequest,
                 completed, firstVersion, failed, failedAt>>

Next ==
  \/ \E i \in Indexes : Request(i)
  \/ \E i \in Indexes : Complete(i)
  \/ ChangeBlob
  \/ Consume

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ blobVersion \in {0, 1}
  /\ requested \subseteq Indexes
  /\ inFlight \subseteq requested
  /\ versionAtRequest \in [Indexes -> {0, 1}]
  /\ completed \in [Indexes -> {-1, 0, 1}]
  /\ consumed \in 0..Blocks
  /\ firstVersion \in {-1, 0, 1}
  /\ failed \in BOOLEAN
  /\ failedAt \in -1..Blocks

\* Blocks are handed to the consumer strictly in order.
InOrder ==
  \A i \in 0..consumed-1 : completed[i] /= -1

\* Nothing from two blob versions is ever delivered together.
NoMixedVersion ==
  consumed = 0 \/ \A i \in 0..consumed-1 : completed[i] = firstVersion

\* A failed download delivers nothing more.
FailClosed ==
  failed => consumed = failedAt

\* The number of outstanding requests never exceeds the window.
WindowBound ==
  Cardinality(inFlight) <= Window

=============================================================================
