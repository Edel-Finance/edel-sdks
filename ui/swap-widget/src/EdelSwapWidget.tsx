import { GuidedWidget } from "./guided/GuidedWidget.js";
import { ClassicWidget, type EdelSwapWidgetProps } from "./widget.js";
export function EdelSwapWidget(props: EdelSwapWidgetProps) {
  return props.experience === "guided" ? (
    <GuidedWidget key={props.network ?? "mainnet"} {...props} />
  ) : (
    <ClassicWidget {...props} />
  );
}
