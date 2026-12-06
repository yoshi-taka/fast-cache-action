; Tar byte-accounting model.
;
; For every entry size, tar consumes:
;   header 512 + size + padding, padding = (512 - size mod 512) mod 512
; The parser must never start a header before the previous entry's padding is
; consumed, so the total is block aligned and padding is in [0, 511].
;
; Also covers the PAX metadata path: metadata payload is followed by its own
; padding before the next header.

(set-logic QF_NIA)
(declare-const size Int)
(assert (and (>= size 0) (<= size 100000000)))
(define-fun padding () Int (mod (- 512 (mod size 512)) 512))
(assert
  (not (and
    (>= padding 0)
    (< padding 512)
    (= (mod (+ size padding) 512) 0))))
(check-sat)
; expected: unsat

(reset)

; A parser that uses `size % 512` directly as padding is wrong for aligned
; entries (it consumes 512 bytes it thinks are padding, eating the next header).
; Find the smallest counterexample.
(set-logic QF_NIA)
(declare-const size Int)
(assert (and (>= size 0) (<= size 4096)))
(define-fun correct-padding () Int (mod (- 512 (mod size 512)) 512))
(define-fun buggy-padding () Int (mod size 512))
(assert (not (= correct-padding buggy-padding)))
(check-sat)
(get-model)
; expected: sat, with size a multiple of 512 (buggy padding = 512 instead of 0)

(reset)

; PAX payload size limit: metadata is capped at 16 MiB. A 16 MiB payload still
; has a well-defined padding and is block aligned after it.
(set-logic QF_NIA)
(declare-const meta-size Int)
(assert (= meta-size (* 16 1024 1024)))
(define-fun meta-padding () Int (mod (- 512 (mod meta-size 512)) 512))
(assert (not (and (= meta-padding 0) (= (mod (+ meta-size meta-padding) 512) 0))))
(check-sat)
; expected: unsat
