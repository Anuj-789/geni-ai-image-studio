import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-line py-12">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:grid-cols-2 md:grid-cols-4">
        <div className="sm:col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">Words in, art out. Create stunning AI images in seconds.</p>
        </div>
        <div>
          <h4 className="mb-3 font-display font-semibold">Product</h4>
          <ul className="space-y-2 text-sm text-muted">
            <li><a href="/#faq" className="hover:text-ink">FAQ</a></li>
            <li><a href="/#styles" className="hover:text-ink">Styles</a></li>
            <li><a href="/#features" className="hover:text-ink">Features</a></li>
            <li><Link to="/docs" className="hover:text-ink">How it works</Link></li>
            
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-display font-semibold">Account</h4>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link to="/login" className="hover:text-ink">Login</Link></li>
            <li><Link to="/register" className="hover:text-ink">Sign up</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-display font-semibold">Safety</h4>
          <p className="text-sm text-muted">Every prompt is checked by our moderation system before generation.</p>
        </div>
      </div>
      <p className="mt-10 text-center text-xs text-muted">© {new Date().getFullYear()} Gen-i. All rights reserved.</p>
    </footer>
  );
}