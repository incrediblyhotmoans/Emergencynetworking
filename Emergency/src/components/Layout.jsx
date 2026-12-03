const Layout = ({ children }) => (
  <main
    className="container"
    style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      padding: 'var(--space-6) var(--space-4)',
    }}
  >
    {children}
  </main>
)

export default Layout