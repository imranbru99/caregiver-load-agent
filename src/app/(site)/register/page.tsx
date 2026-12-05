import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="wrap">
      <Frame kicker="Register" title="Open a member desk." lede="Registration creates a USER account. An admin can later assign staff. You choose the password.">
        <RegisterForm />
        <BoundaryLine />
      </Frame>
    </div>
  );
}
