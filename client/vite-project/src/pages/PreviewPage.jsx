
import { useState } from "react";

import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import Spinner from "../components/ui/Spinner";

function PreviewPage() {
  const [email, setEmail] = useState("");

  return (
    <div className="min-h-screen bg-[#F3EDE3] p-8">
      <div className="mx-auto max-w-5xl space-y-10">

        <header>
          <p className="text-sm tracking-[0.3em] text-[#66734A]">
            DESIGN SYSTEM
          </p>
          <h1 className="mt-2 text-4xl font-semibold">
            NØRTH UI Components
          </h1>
          <p className="mt-2 text-[#77776F]">
            A preview of our reusable components.
          </p>
        </header>

        {/* Buttons */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Buttons</h2>

          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="danger">Danger</Button>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        {/* Inputs */}
        <section className="max-w-md space-y-4">
          <h2 className="text-xl font-semibold">Inputs</h2>

          <Input
            label="Email Address"
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            id="password"
            type="password"
            placeholder="Enter password"
          />

          <Input
            label="Email with error"
            id="error-email"
            error="Please enter a valid email."
          />
        </section>

        {/* Badges */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Badges</h2>

          <div className="flex flex-wrap gap-3">
            <Badge variant="success">Delivered</Badge>
            <Badge variant="warning">Pending</Badge>
            <Badge variant="danger">Cancelled</Badge>
            <Badge variant="neutral">Processing</Badge>
          </div>
        </section>

        {/* Cards */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Cards</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <p className="text-sm text-[#77776F]">Total Revenue</p>
              <h3 className="mt-2 text-3xl font-semibold">₹45,000</h3>
            </Card>

            <Card>
              <p className="text-sm text-[#77776F]">Total Orders</p>
              <h3 className="mt-2 text-3xl font-semibold">128</h3>
            </Card>
          </div>
        </section>

        {/* Spinner */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Loading Spinner</h2>
          <Spinner size="lg" />
        </section>

      </div>
    </div>
  );
}

export default PreviewPage;
