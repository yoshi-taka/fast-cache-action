---------------- MODULE CacheLifecycle ----------------
\* Save/restore lifecycle compatibility with actions/cache.
\*
\* The model abstracts the cache service as a nondeterministic hit/miss and
\* checks the observable action contract:
\*   - CACHE_KEY is saved before a save can happen
\*   - an exact primary-key hit suppresses the save
\*   - cache-hit is true only for an exact match
\*   - lookup-only never extracts
\*   - fail-on-cache-miss only fails on a miss
\*
EXTENDS Naturals, TLC

CONSTANTS PrimaryKey, RestoreKeys, CacheMode, FailOnCacheMiss, LookupOnly

VARIABLES phase, hit, matchedKey, stateKey, stateResult, outputHit,
          saved, saveAttempted, failed, extracted

vars == <<phase, hit, matchedKey, stateKey, stateResult, outputHit,
         saved, saveAttempted, failed, extracted>>

Init ==
  /\ phase = "init"
  /\ hit = FALSE
  /\ matchedKey = ""
  /\ stateKey = ""
  /\ stateResult = ""
  /\ outputHit = FALSE
  /\ saved = FALSE
  /\ saveAttempted = FALSE
  /\ failed = FALSE
  /\ extracted = FALSE

\* Restore is attempted with the primary key and ordered restore keys.
RestoreHit ==
  /\ phase = "init"
  /\ \E k \in {PrimaryKey} \union RestoreKeys :
       /\ hit' = TRUE
       /\ matchedKey' = k
       /\ stateKey' = PrimaryKey
       /\ stateResult' = k
       /\ outputHit' = (k = PrimaryKey)
       /\ extracted' = ~LookupOnly
       /\ phase' = "restored"
       /\ UNCHANGED <<saved, saveAttempted, failed>>

RestoreMiss ==
  /\ phase = "init"
  /\ hit' = FALSE
  /\ stateKey' = PrimaryKey
  /\ phase' = "restored"
  /\ failed' = FailOnCacheMiss
  /\ UNCHANGED <<matchedKey, stateResult, outputHit, saved, saveAttempted, extracted>>

FeatureUnavailable ==
  /\ phase = "init"
  /\ stateKey' = ""
  /\ outputHit' = FALSE
  /\ phase' = "skipped"
  /\ UNCHANGED <<hit, matchedKey, stateResult, saved, saveAttempted, failed, extracted>>

Save ==
  /\ phase = "restored"
  /\ CacheMode \in {"write", "write-only"}
  /\ ~(hit /\ matchedKey = PrimaryKey)
  /\ saveAttempted' = TRUE
  /\ saved' = TRUE
  /\ phase' = "done"
  /\ UNCHANGED <<hit, matchedKey, stateKey, stateResult, outputHit, failed, extracted>>

SkipSaveExact ==
  /\ phase = "restored"
  /\ hit /\ matchedKey = PrimaryKey
  /\ saveAttempted' = TRUE
  /\ saved' = FALSE
  /\ phase' = "done"
  /\ UNCHANGED <<hit, matchedKey, stateKey, stateResult, outputHit, failed, extracted>>

SkipSaveMode ==
  /\ phase = "restored"
  /\ CacheMode \in {"none", "read"}
  /\ saveAttempted' = TRUE
  /\ saved' = FALSE
  /\ phase' = "done"
  /\ UNCHANGED <<hit, matchedKey, stateKey, stateResult, outputHit, failed, extracted>>

Finish ==
  /\ phase \in {"done", "skipped"}
  /\ UNCHANGED <<phase, hit, matchedKey, stateKey, stateResult, outputHit,
                 saved, saveAttempted, failed, extracted>>

Next ==
  \/ RestoreHit
  \/ RestoreMiss
  \/ FeatureUnavailable
  \/ Save
  \/ SkipSaveExact
  \/ SkipSaveMode
  \/ Finish

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ phase \in {"init", "restored", "done", "skipped"}
  /\ matchedKey \in {""} \union {PrimaryKey} \union RestoreKeys
  /\ stateKey \in {"", PrimaryKey}
  /\ stateResult \in {""} \union {PrimaryKey} \union RestoreKeys
  /\ hit \in BOOLEAN
  /\ outputHit \in BOOLEAN
  /\ saved \in BOOLEAN
  /\ saveAttempted \in BOOLEAN
  /\ failed \in BOOLEAN
  /\ extracted \in BOOLEAN

Lifecycle ==
  \* A save never happens before a restore completed.
  /\ (saved => phase = "done")
  \* Saving requires the primary key to have been recorded.
  /\ (saveAttempted => stateKey = PrimaryKey) \/ phase = "skipped"
  \* An exact primary hit suppresses saving.
  /\ (saved => ~(hit /\ matchedKey = PrimaryKey))
  \* cache-hit is sound: it implies an exact match.
  /\ (outputHit => hit /\ matchedKey = PrimaryKey)
  \* lookup-only never extracts.
  /\ (LookupOnly => ~extracted)
  \* fail-on-cache-miss is the only reason restore fails.
  /\ (failed => ~hit /\ FailOnCacheMiss)
  \* The matched key is only published when something was hit.
  /\ (stateResult /= "" => hit)
  \* The published match is exactly the key the lookup returned.
  /\ (hit => stateResult = matchedKey)
  \* Extraction implies a hit.
  /\ (extracted => hit)

=============================================================================
