import { Component } from 'react';

export default class CellErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError() {
    return { error: true };
  }

  render() {
    if (this.state.error) {
      return <span className="text-alert-500">-</span>;
    }
    return this.props.children;
  }
}
