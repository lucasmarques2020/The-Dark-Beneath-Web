import { createApp } from "vue";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/im-fell-english/400.css";
import "@fontsource/im-fell-english/400-italic.css";
import "./assets/styles/base.scss";
import App from "./App.vue";
import router from "./router";
import { vReveal } from "./composables/reveal";

createApp(App).use(router).directive("reveal", vReveal).mount("#app");
