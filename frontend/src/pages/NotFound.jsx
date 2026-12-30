import { Link } from "react-router-dom";
import Logo from "../components/common/Logo";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <div className="mb-6 flex justify-center"><Logo /></div>
        <p className="font-display text-8xl font-bold grad-text">404</p>
        <p className="mt-2 text-muted">This page wandered off into the latent space.</p>
        <Link to="/" className="btn-primary mt-6">Back home</Link>
      </div>
    </div>
  );
}
