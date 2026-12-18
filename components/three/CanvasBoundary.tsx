"use client";

import { Component } from "react";

/** If WebGL fails after all, the still image behind the canvas stays. */
export class CanvasBoundary extends Component<{
  children: React.ReactNode;
  onError: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
