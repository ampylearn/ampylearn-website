"use client";

// SplitText, registered only by the components that split text.
import { SplitText } from "gsap/SplitText";

import { gsap } from "./gsap";

gsap.registerPlugin(SplitText);

export { SplitText };
