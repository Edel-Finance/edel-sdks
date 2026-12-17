import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    backgrounds: {
      options: {
        marketsDark: { name: "Edel Markets Dark", value: "#020c0a" },
        marketsLight: { name: "Edel Markets Light", value: "#ffffff" },
      },
    },
  },
  initialGlobals: {
    backgrounds: { value: "marketsDark" },
  },
};

export default preview;
