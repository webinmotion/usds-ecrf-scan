import { render } from 'preact';

import './style.css';
import AnalysisDashboard from './components/AnalysisDashboard';

export function App() {
	return ( <AnalysisDashboard /> );
}

render(<App />, document.getElementById('app'));
