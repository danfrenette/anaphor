# Morph surface

`MorphSurface` is a controlled expanding surface with persistent actions and a
bottom-right origin. The consumer owns `open`, `onOpenChange`, content and optional
bar composition. The independent `/morph-surface` reference demonstrates controls
and code without depending on manual navigation or a contextual tools host.

Escape and explicit close return focus to the activating action. Outside presses
dismiss without taking focus from their target. Closed content becomes inert
immediately. Keyboard activation and reduced motion skip spatial movement. The
shell retains its identity and bottom anchor as content changes.

Reveal surface, Expanding panel, and Unfold surface are candidate names. No API
rename is approved; imports and registry usage retain `MorphSurface`.

Run the standalone surface checks in `e2e/playground.spec.ts` and the route checks
in `e2e/manual-pages.spec.ts`. Package integration tests remain the contract seam
for consumer composition and event ownership.
