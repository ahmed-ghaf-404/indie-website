import "../styles/navbar.css"
import { Link } from "react-router-dom"

export default function Navbar() {

    return <nav className="nav">
        <ul>
            <li>
                <Link to="/blog">Blog</Link > 
            </li>
            <li>
                <Link to="/about">About</Link > 
            </li>
            <li>
                <Link to="/kys">something</Link > 
            </li>
        </ul>
    </nav>
}
