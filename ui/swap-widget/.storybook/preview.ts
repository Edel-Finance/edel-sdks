import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    backgrounds: {
      options: {
        alpineDark: { name: "Alpine Forest Dark", value: "#020c0a" },
        alpineLight: { name: "Alpine Forest Light", value: "#e7eeec" },
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: "alpineDark" },
  },
};

export default preview;
