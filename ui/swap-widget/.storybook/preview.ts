import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
  parameters: {
    layout: "centered",
    backgrounds: {
      options: {
        alpineDark: { name: "Alpine Forest Dark", value: "#050d0a" },
        alpineLight: { name: "Alpine Forest Light", value: "#eef4f1" },
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: "alpineDark" },
  },
};

export default preview;
