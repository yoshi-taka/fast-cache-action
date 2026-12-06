; A tiny string-list datatype used by the version model.
(declare-datatypes ((L 0)) (((nil) (cons (head String) (tail L)))))

(define-fun-rec suffix ((prefix L) (extra L)) L
  (ite (= prefix nil)
       extra
       (cons (head prefix) (suffix (tail prefix) extra))))

(define-fun-rec length ((l L)) Int
  (ite (= l nil) 0 (+ 1 (length (tail l)))))
