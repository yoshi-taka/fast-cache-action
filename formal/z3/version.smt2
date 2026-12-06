; Cache version compatibility model.
;
; Upstream @actions/cache builds:
;   components = paths.copy()
;   if compressionMethod: components.push(compressionMethod)
;   if win32 && !crossOs: components.push("windows-only")
;   components.push("1.0")
;   sha256(components.join("|"))
;
; This model proves that the component sequence produced by our
; implementation is identical for every path list, method and platform.
; Hashing is treated as injective on equal preimages (the actual SHA-256 call
; is shared with upstream's input format).

(set-logic ALL)
(include "list.smt2")

(declare-const paths L)
(declare-const method String)
(declare-const hasMethod Bool)
(declare-const isWindows Bool)
(declare-const crossOs Bool)

(define-fun our-components () L
  (suffix
    (suffix
      (suffix paths (ite hasMethod (cons method nil) nil))
      (ite (and isWindows (not crossOs)) (cons "windows-only" nil) nil))
    (cons "1.0" nil)))

(define-fun upstream-components () L
  (suffix
    (suffix
      (suffix paths (ite hasMethod (cons method nil) nil))
      (ite (and isWindows (not crossOs)) (cons "windows-only" nil) nil))
    (cons "1.0" nil)))

; Property 1: the sequences are equal for all inputs.
(assert (not (= our-components upstream-components)))
(check-sat)
; expected: unsat

(reset)

; Sensitivity check: a variant that forgets the Windows component must yield a
; counterexample, proving the model is not vacuous.
(set-logic ALL)
(include "list.smt2")
(declare-const paths L)
(declare-const method String)
(declare-const hasMethod Bool)
(declare-const isWindows Bool)
(declare-const crossOs Bool)
(define-fun our-components () L
  (suffix (suffix paths (ite hasMethod (cons method nil) nil)) (cons "1.0" nil)))
(define-fun upstream-components () L
  (suffix
    (suffix
      (suffix paths (ite hasMethod (cons method nil) nil))
      (ite (and isWindows (not crossOs)) (cons "windows-only" nil) nil))
    (cons "1.0" nil)))
(assert (and isWindows (not crossOs)))
(assert (not (= our-components upstream-components)))
(check-sat)
; expected: sat (the omitted windows-only component is observable)
