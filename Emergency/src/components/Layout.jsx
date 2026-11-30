const Layout = ({ children }) => (
  <main
    className="container"
    style={{ display: 'grid', placeItems: 'center', paddingBlock: 'var(--space-6)' }}
  >
    {children}
  </main>
)

export default Layout