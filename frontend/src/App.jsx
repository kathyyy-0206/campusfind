import { Link, Routes, Route } from 'react-router-dom'
import ReportList from './pages/ReportList.jsx'
import ReportDetail from './pages/ReportDetail.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<ReportList />} />
      <Route path="/reports/:id" element={<ReportDetail />} />
      <Route
        path="*"
        element={
          <main className="container">
            <p>Page not found.</p>
            <Link to="/">Back to all reports</Link>
          </main>
        }
      />
    </Routes>
  )
}

export default App