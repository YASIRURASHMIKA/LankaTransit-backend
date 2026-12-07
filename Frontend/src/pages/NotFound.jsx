import { Link } from "react-router-dom";
import "./Pages.css";

function NotFound() {
    return (
        <div className="page-status">
            <h1>404 – Page not found</h1>
            <p>The page you are looking for does not exist.</p>
            <Link to="/" className="page-button" style={{ textDecoration: "none" }}>
                Back to home
            </Link>
        </div>
    );
}

export default NotFound;
