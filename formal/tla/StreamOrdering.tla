---------------- MODULE StreamOrdering ----------------
\* Ordering model of the batched native streaming extractor.
\*
\* Operations from the archive are either async writes (batched, executed by
\* writers) or synchronous operations (mkdir, symlink, hardlink) that drain
\* their stripe first. Hardlinks additionally require every writer to finish.
\*
\* Checked invariants:
\*   NoReuse       two in-flight operations never share a segment
\*   DependentOrder dependent operations execute in archive order
\*   Finished      once the archive is parsed and writers drained, the tree
\*                 equals the sequential application of the archive
\* TLC also checks for deadlocks (no action enabled before completion).
\*
\* This is an abstract model. It does not prove the C implementation; the
\* differential fuzzer covers that side.

EXTENDS Naturals, Sequences, FiniteSets, TLC

\* DrainStripe = FALSE models an implementation that skips the drain; TLC must
\* find DependentOrder violated. The safety condition for skipping a drain is
\* that the operation cannot replace an existing path (mkdir of a new
\* directory) or that it resolves after every writer (hardlinks).
CONSTANT DrainStripe

\* Concrete small model: two subtrees (a and x), two segments, one hardlink.
Ops ==
  << [kind |-> "write", path |-> "a/b", effect |-> "f1"],
     [kind |-> "sync", path |-> "a", effect |-> "s"],
     [kind |-> "write", path |-> "a/b", effect |-> "f2"],
     [kind |-> "link", path |-> "a", effect |-> "h"],
     [kind |-> "write", path |-> "x/y", effect |-> "f3"] >>
Paths == {"a", "a/b", "x", "x/y"}
Segments == {"s1", "s2"}
StripeOf(p) == IF p \in {"a", "a/b"} THEN "a" ELSE "x"
Depends ==
  { <<"a", "a/b">>, <<"a/b", "a">>, <<"a", "x">>, <<"x", "a">>,
    <<"a/b", "x/y">>, <<"x/y", "a/b">> }

ASSUME Ops # <<>>
ASSUME \A p, q \in Paths : <<p, q>> \in Depends <=> <<q, p>> \in Depends

NoOp == [p \in Paths |-> "none"]

Dependent(i, j) ==
  i = j \/ <<Ops[i].path, Ops[j].path>> \in Depends

VARIABLES parsed, inflight, segOf, final, log

vars == <<parsed, inflight, segOf, final, log>>

Free == Segments \ { segOf[i] : i \in inflight }

Init ==
  /\ parsed = 0
  /\ inflight = {}
  /\ segOf = [i \in 1..Len(Ops) |-> "none"]
  /\ final = NoOp
  /\ log = <<>>

\* A write is handed to a writer and takes a segment until it completes.
ParseWrite ==
  /\ parsed < Len(Ops)
  /\ Ops[parsed + 1].kind = "write"
  /\ \E s \in Free :
       /\ segOf' = [segOf EXCEPT ![parsed + 1] = s]
       /\ inflight' = inflight \union { parsed + 1 }
       /\ parsed' = parsed + 1
       /\ UNCHANGED <<final, log>>

\* A synchronous operation waits for its stripe, a hardlink for everything.
ParseSync ==
  /\ parsed < Len(Ops)
  /\ Ops[parsed + 1].kind \in {"sync", "link"}
  /\ (DrainStripe => \A i \in inflight : StripeOf(Ops[i].path) # StripeOf(Ops[parsed + 1].path))
  /\ (Ops[parsed + 1].kind = "link" => inflight = {})
  /\ parsed' = parsed + 1
  /\ final' = [final EXCEPT ![Ops[parsed + 1].path] = Ops[parsed + 1].effect]
  /\ log' = Append(log, parsed + 1)
  /\ UNCHANGED <<inflight, segOf>>

Complete(i) ==
  /\ i \in inflight
  /\ inflight' = inflight \ { i }
  /\ final' = [final EXCEPT ![Ops[i].path] = Ops[i].effect]
  /\ log' = Append(log, i)
  /\ UNCHANGED <<parsed, segOf>>

Terminated == parsed = Len(Ops) /\ inflight = {}

Finish ==
  /\ Terminated
  /\ UNCHANGED vars

Next ==
  \/ ParseWrite
  \/ ParseSync
  \/ \E i \in inflight : Complete(i)
  \/ Finish

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ parsed \in 0..Len(Ops)
  /\ inflight \subseteq 1..Len(Ops)
  /\ segOf \in [1..Len(Ops) -> Segments \union {"none"}]
  /\ final \in [Paths -> {"none", "f1", "f2", "f3", "s", "h"}]
  /\ log \in Seq(1..Len(Ops))

NoReuse ==
  \A i, j \in inflight : i # j => segOf[i] # segOf[j]

PositionOf(i) == CHOOSE k \in DOMAIN log : log[k] = i

Range(seq) == { seq[k] : k \in DOMAIN seq }

DependentOrder ==
  \A i, j \in 1..Len(Ops) :
    i < j /\ Dependent(i, j) /\ i \in Range(log) /\ j \in Range(log)
      => PositionOf(i) < PositionOf(j)

\* Sequential application of the archive.
RECURSIVE Ref(_, _)
Ref(seq, state) ==
  IF seq = <<>> THEN state
  ELSE Ref(Tail(seq), [state EXCEPT ![Head(seq).path] = Head(seq).effect])

Finished ==
  (parsed = Len(Ops) /\ inflight = {}) => final = Ref(Ops, NoOp)

=============================================================================
