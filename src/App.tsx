import { RouterProvider } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from './store'
import { router } from './routes'
import { useAuthRestore } from './hooks/useAuthRestore'

function AppContent() {
  useAuthRestore()
  return <RouterProvider router={router} />
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  )
}

export default App
