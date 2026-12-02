import {NavLink, Outlet} from "react-router";

export default function RootLayout() {
    return (
        <div className="app-container">
            <header className="app-header">
                <h1 className="brand-title">Library Manager</h1>
                <nav className="main-nav">
                    <NavLink to="/books" className ={({isActive}) => (isActive ? "nav-link active" : "nav-link")}>Home</NavLink>
                    <NavLink to="/visitors" className ={({isActive}) => (isActive ? "nav-link active" : "nav-link")}>Visitors</NavLink>
                    <NavLink to="/cards" className ={({isActive}) => (isActive ? "nav-link active" : "nav-link")}>Cards</NavLink>
                    <NavLink to="/statistics" className ={({isActive}) => (isActive ? "nav-link active" : "nav-link")}>Statistics</NavLink>
                </nav>
            </header>
            <main className="app-content">
                <Outlet />
            </main>
        </div>
    );
}
