import { createApp } from "vue";
import {
  ElAlert,
  ElButton,
  ElDialog,
  ElInput,
  ElOption,
  ElSelect,
  ElSegmented,
  ElSwitch,
  ElTooltip
} from "element-plus";
import "element-plus/es/components/alert/style/css";
import "element-plus/es/components/button/style/css";
import "element-plus/es/components/dialog/style/css";
import "element-plus/es/components/input/style/css";
import "element-plus/es/components/message/style/css";
import "element-plus/es/components/option/style/css";
import "element-plus/es/components/select/style/css";
import "element-plus/es/components/segmented/style/css";
import "element-plus/es/components/switch/style/css";
import "element-plus/es/components/tooltip/style/css";
import App from "./App.vue";
import "./style.css";

function installInteractionGuards() {
  // document.addEventListener("keydown", (event) => {
  //   if (event.key === "F12") {
  //     event.preventDefault();
  //   }
  // });

  // document.addEventListener("contextmenu", (event) => {
  //   event.preventDefault();
  // });

  // document.addEventListener("keydown", (event) => {
  //   const forbiddenKeys = ["I", "J", "U", "S"];
  //   if (event.ctrlKey && forbiddenKeys.includes(event.key.toUpperCase())) {
  //     event.preventDefault();
  //   }
  // });

  // let isDevToolsOpen = false;

  // function detectDevTools() {
  //   const threshold = 160;
  //   const widthThreshold = window.outerWidth - window.innerWidth > threshold;
  //   const heightThreshold = window.outerHeight - window.innerHeight > threshold;
  //   const nextState = widthThreshold || heightThreshold;

  //   if (nextState !== isDevToolsOpen) {
  //     isDevToolsOpen = nextState;
  //     window.__DEVTOOLS_OPEN__ = isDevToolsOpen;
  //   }
  // }

  // detectDevTools();
  // window.setInterval(detectDevTools, 1000);
}

installInteractionGuards();

const app = createApp(App);

app.component(ElAlert.name, ElAlert);
app.component(ElButton.name, ElButton);
app.component(ElDialog.name, ElDialog);
app.component(ElInput.name, ElInput);
app.component(ElOption.name, ElOption);
app.component(ElSelect.name, ElSelect);
app.component(ElSegmented.name, ElSegmented);
app.component(ElSwitch.name, ElSwitch);
app.component(ElTooltip.name, ElTooltip);

app.mount("#app");
