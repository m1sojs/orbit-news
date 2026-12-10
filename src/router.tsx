import { createBrowserRouter } from 'react-router'
import { RootLayout } from './components/RootLayout'
import AboutPage from './pages/AboutPage'
import ArticleDetailPage from './pages/ArticleDetailPage'
import ArticlesPage from './pages/ArticlesPage'
import CollectionPage from './pages/CollectionPage'
import NotFoundPage from './pages/NotFoundPage'
import SourcesPage from './pages/SourcesPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <ArticlesPage /> },
      { path: 'article/:id', element: <ArticleDetailPage /> },
      { path: 'collection', element: <CollectionPage /> },
      { path: 'sources', element: <SourcesPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
