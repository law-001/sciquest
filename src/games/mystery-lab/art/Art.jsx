/* Every Mystery Lab illustration is an inline SVG drawn in its own viewBox.
   Rendered on its own it behaves like an <img> (size it with CSS width/height;
   the viewBox keeps the shape). Rendered inside another <svg> it nests: pass
   x / y / width / height in the parent's units and it scales into that box. */
export function Art({ viewBox, label, children, ...rest }) {
  return (
    <svg
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}
