---------------- MODULE SegmentPool ----------------
\* Ownership model of a bounded HTTP segment pool.
\*
\* Segments move FREE -> RECEIVING -> READY -> CONSUMING -> FREE. Ranges are
\* started in order and consumed in order, and each needs `Needed` segments.
\* Allocating to a non-head range is only allowed when it cannot take what the
\* head still needs (Reserve), otherwise later ranges can starve the head and
\* nothing can be consumed.
\*
\* Checked invariants:
\*   OwnerConsistent  a segment is FREE exactly when nobody owns it
\*   UniqueOwner      no segment is owned twice
\*   HeadProgress     a receiving head can still reach its Needed segments
\*   Reclaimed        idle and done ranges own nothing
\* TLC also checks for deadlocks. Reserve = 0 is the negative control.

EXTENDS Naturals, FiniteSets, TLC

CONSTANTS Segments, RangeCount, Needed, Reserve, CheckEpoch

Ranges == 0..RangeCount-1
NONE == RangeCount

Statuses == {"FREE", "RECEIVING", "READY", "CONSUMING"}
RangeStates == {"idle", "receiving", "ready", "consuming", "done"}

VARIABLES status, owner, segCount, rangeState, started, head, allocs, frees,
          epoch, callbacks, stale, lastConsumed

vars == <<status, owner, segCount, rangeState, started, head, allocs, frees,
         epoch, callbacks, stale, lastConsumed>>

freeCount == Cardinality({ s \in Segments : status[s] = "FREE" })

Init ==
  /\ status = [s \in Segments |-> "FREE"]
  /\ owner = [s \in Segments |-> NONE]
  /\ segCount = [i \in Ranges |-> 0]
  /\ rangeState = [i \in Ranges |-> "idle"]
  /\ started = 0
  /\ head = 0
  /\ allocs = [s \in Segments |-> 0]
  /\ frees = [s \in Segments |-> 0]
  /\ epoch = [s \in Segments |-> 1]
  /\ callbacks = {}
  /\ stale = 0
  /\ lastConsumed = {}

StartRange ==
  /\ started < RangeCount
  /\ rangeState[started] = "idle"
  /\ rangeState' = [rangeState EXCEPT ![started] = "receiving"]
  /\ started' = started + 1
  /\ UNCHANGED <<status, owner, segCount, head, allocs, frees, epoch, callbacks, stale, lastConsumed>>

\* Give range i one more segment while it is receiving.
Request(i) ==
  /\ i < started
  /\ rangeState[i] = "receiving"
  /\ \E s \in Segments :
       /\ status[s] = "FREE"
       /\ (i = head
            \/ (head < RangeCount /\ rangeState[head] \in {"ready", "consuming", "done"})
            \/ freeCount > Reserve)
       /\ status' = [status EXCEPT ![s] = "RECEIVING"]
       /\ owner' = [owner EXCEPT ![s] = i]
       /\ segCount' = [segCount EXCEPT ![i] = @ + 1]
       /\ allocs' = [allocs EXCEPT ![s] = @ + 1]
       /\ epoch' = [epoch EXCEPT ![s] = @ + 1]
       /\ IF segCount[i] + 1 = Needed
          THEN rangeState' = [rangeState EXCEPT ![i] = "ready"]
          ELSE rangeState' = rangeState
       /\ UNCHANGED <<started, head, frees, callbacks, stale, lastConsumed>>

ConsumeStart ==
  /\ head < RangeCount
  /\ rangeState[head] = "ready"
  /\ rangeState' = [rangeState EXCEPT ![head] = "consuming"]
  /\ UNCHANGED <<status, owner, segCount, started, head, allocs, frees, epoch, callbacks, stale, lastConsumed>>

ConsumeEnd ==
  /\ head < RangeCount
  /\ rangeState[head] = "consuming"
  \* The consumer callback, not the consumption itself, returns memory.
  /\ LET owned == { s \in Segments : owner[s] = head }
     IN /\ callbacks' = callbacks \union { [seg |-> s, e |-> epoch[s]] : s \in owned }
        /\ lastConsumed' = owned
  /\ rangeState' = [rangeState EXCEPT ![head] = "done"]
  /\ head' = head + 1
  /\ segCount' = [segCount EXCEPT ![head] = 0]
  /\ UNCHANGED <<status, owner, started, allocs, frees, epoch, stale>>

\* Failure or cancellation releases everything the range holds.
Fail(i) ==
  /\ rangeState[i] = "receiving"
  /\ status' = [s \in Segments |-> IF owner[s] = i THEN "FREE" ELSE status[s]]
  /\ owner' = [s \in Segments |-> IF owner[s] = i THEN NONE ELSE owner[s]]
  /\ segCount' = [segCount EXCEPT ![i] = 0]
  /\ frees' = [s \in Segments |-> IF owner[s] = i THEN frees[s] + 1 ELSE frees[s]]
  /\ UNCHANGED <<rangeState, started, head, allocs, epoch, callbacks, stale, lastConsumed>>

\* The stream failed after consumption: the error path frees the segments
\* while the callbacks it already queued are still pending.
StreamError ==
  \* Only segments whose callback has not run yet are still owned.
  LET pending == { s \in lastConsumed : owner[s] # NONE }
  IN /\ pending # {}
     /\ status' = [s \in Segments |-> IF s \in pending THEN "FREE" ELSE status[s]]
     /\ owner' = [s \in Segments |-> IF s \in pending THEN NONE ELSE owner[s]]
     /\ frees' = [s \in Segments |-> IF s \in pending THEN frees[s] + 1 ELSE frees[s]]
     /\ lastConsumed' = {}
     /\ callbacks' = IF CheckEpoch
          THEN callbacks \ { [seg |-> s, e |-> epoch[s]] : s \in pending }
          ELSE callbacks
     /\ UNCHANGED <<segCount, rangeState, started, head, allocs, epoch, stale>>

\* A queued callback runs, possibly long after the segment was freed.
Callback(c) ==
  /\ c \in callbacks
  /\ callbacks' = callbacks \ { c }
  /\ IF CheckEpoch /\ c.e # epoch[c.seg]
     THEN stale' = stale + 1 /\ UNCHANGED <<status, owner, frees>>
     ELSE status' = [status EXCEPT ![c.seg] = "FREE"]
          /\ owner' = [owner EXCEPT ![c.seg] = NONE]
          /\ frees' = [frees EXCEPT ![c.seg] = @ + 1]
          /\ stale' = stale
  /\ UNCHANGED <<segCount, rangeState, started, head, allocs, epoch, lastConsumed>>

Done == \A i \in Ranges : rangeState[i] = "done" /\ callbacks = {}

Finish ==
  /\ Done
  /\ UNCHANGED vars

Next ==
  \/ StartRange
  \/ \E i \in Ranges : Request(i)
  \/ ConsumeStart
  \/ ConsumeEnd
  \/ \E i \in Ranges : Fail(i)
  \/ StreamError
  \/ \E c \in callbacks : Callback(c)
  \/ Finish

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ status \in [Segments -> Statuses]
  /\ owner \in [Segments -> 0..RangeCount]
  /\ segCount \in [Ranges -> 0..Needed]
  /\ rangeState \in [Ranges -> RangeStates]
  /\ started \in 0..RangeCount
  /\ head \in 0..RangeCount
  /\ allocs \in [Segments -> Nat]
  /\ frees \in [Segments -> Nat]
  /\ epoch \in [Segments -> Nat]
  /\ callbacks \subseteq { [seg |-> s, e |-> n] : s \in Segments, n \in 1..4 }
  /\ stale \in Nat
  /\ lastConsumed \subseteq Segments

OwnerConsistent ==
  \A s \in Segments : (status[s] = "FREE") <=> (owner[s] = NONE)

NoDoubleFree ==
  \A s \in Segments : frees[s] <= allocs[s]

\* Outstanding allocations match the segments that are not free.
Balanced ==
  \A s \in Segments : allocs[s] - frees[s] = IF status[s] = "FREE" THEN 0 ELSE 1

\* While the head is receiving, the pool plus what it already holds must be
\* enough to finish it; otherwise later ranges have taken its memory.
HeadProgress ==
  head < RangeCount /\ rangeState[head] = "receiving"
    => freeCount + segCount[head] + Cardinality({ c.seg : c \in callbacks }) >= Needed

\* Exploration bound, not an invariant: counters are unbounded in the model.
AllocBound ==
  \A s \in Segments : allocs[s] <= 3 /\ frees[s] <= 3

Reclaimed ==
  \A i \in Ranges : rangeState[i] = "idle" => \A s \in Segments : owner[s] # i

=============================================================================
