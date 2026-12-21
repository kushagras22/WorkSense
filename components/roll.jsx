import { Children, cloneElement, isValidElement } from "react";

// Text whose letters roll upwards, one after another, when the link or button
// around it is hovered. Screen readers get the plain text.
function Roll({ text }) {
  return (
    <span className="roll">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="roll-track">
        {Array.from(text).map((char, index) => (
          <span key={index} className="roll-char" style={{ "--i": index }}>
            {char === " " ? "\u00a0" : char}
          </span>
        ))}
      </span>
    </span>
  );
}

// Rolls the plain text among some children and leaves icons alone
export const rollText = (children) =>
  Children.map(children, (child) =>
    typeof child === "string" && child.trim() ? <Roll text={child.trim()} /> : child
  );

// The same for asChild components, where the text sits inside the only child
export const rollChild = (child) =>
  isValidElement(child)
    ? cloneElement(child, undefined, rollText(child.props.children))
    : child;
