import Link from "next/link";
import { V2VLogo } from "./V2VLogo";

export function Footer() {
  return (
    <footer className="bg-v2v-deep text-white border-t border-purple-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <V2VLogo light />
            <p className="mt-4 text-sm text-purple-100/80 max-w-md leading-relaxed">
              V2V Tech – Vision To Value Technologies. Connecting student
              innovation, agricultural engagement, MSME partnerships, bulk
              procurement, and customer experiences.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-200">
              Collections
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-purple-100/80">
              <li>
                <Link href="/collections/students" className="hover:text-white transition-colors">
                  Student Visits
                </Link>
              </li>
              <li>
                <Link href="/collections/farmers" className="hover:text-white transition-colors">
                  Farmers
                </Link>
              </li>
              <li>
                <Link href="/collections/bulk-buyers" className="hover:text-white transition-colors">
                  Bulk Buyers
                </Link>
              </li>
              <li>
                <Link href="/collections/msme" className="hover:text-white transition-colors">
                  MSME
                </Link>
              </li>
              <li>
                <Link href="/collections/customers" className="hover:text-white transition-colors">
                  Customers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-200">
              Company
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-purple-100/80">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-white transition-colors">
                  All Reviews
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-purple-200/70">
          <p>© {new Date().getFullYear()} V2V Tech – Vision To Value Technologies.</p>
          <p>Engagement Showcase &amp; Stakeholder Review Portal</p>
        </div>
      </div>
    </footer>
  );
}
