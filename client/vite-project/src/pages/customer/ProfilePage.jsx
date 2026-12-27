
import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  UserRound,
  Mail,
  CalendarDays,
  Package,
  MapPin,
  Settings,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import ChangePasswordForm from "../../components/customer/ChangePasswordForm";
import EditProfileForm from "../../components/customer/EditProfileForm";
import DeactivateAccountForm from "../../components/customer/DeactivateAccountForm";

function ProfilePage() {
  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const [activeForm, setActiveForm] = useState(null);

  const toggleForm = (form) => {
    setActiveForm((current) => (current === form ? null : form));
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const accountLinks = [
    {
      title: "My Orders",
      description: "View and track your orders",
      icon: Package,
      path: "/orders",
    },
    {
      title: "My Addresses",
      description: "Manage your delivery addresses",
      icon: MapPin,
      path: "/addresses",
    },
    {
      title: "Account Settings",
      description: "Manage your account preferences",
      icon: Settings,
      path: "/account-settings",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F3EDE3]">
      {/* Page Header */}
      <section className="border-b border-[#DED7CB] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-12 sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
            Your Account
          </p>

          <h1 className="mt-3 text-3xl font-semibold text-[#292B25] sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-3 text-sm text-[#77776F]">
            Manage your personal information and account.
          </p>
        </div>
      </section>

      {/* Profile Content */}
      <section className="mx-auto max-w-[1200px] px-6 py-12 sm:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">

          {/* Sticky Left Profile Card */}
          <aside className="h-fit border border-[#DED7CB] bg-white p-8 lg:sticky lg:top-8">
            <div className="flex flex-col items-center text-center">
              <div className="grid size-24 place-items-center rounded-full bg-[#E4D9C8] text-[#66734A]">
                <UserRound size={42} strokeWidth={1.5} />
              </div>

              <h2 className="mt-5 text-xl font-semibold text-[#292B25]">
                {user.name}
              </h2>

              <p className="mt-1 text-sm text-[#77776F]">
                {user.email}
              </p>

              <span className="mt-4 inline-flex items-center gap-2 bg-[#EEF0E8] px-4 py-2 text-xs font-medium capitalize text-[#66734A]">
                <ShieldCheck size={15} />
                {user.roles?.join(", ") || "Customer"}
              </span>
            </div>

            <div className="mt-8 border-t border-[#DED7CB] pt-6">
              <div className="flex items-center gap-3">
                <CalendarDays
                  size={18}
                  className="text-[#66734A]"
                />

                <div>
                  <p className="text-xs text-[#77776F]">
                    Member Since
                  </p>

                  <p className="mt-1 text-sm font-medium text-[#292B25]">
                    {memberSince}
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Independently Scrollable Right Side */}
          <div className="min-w-0 lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto lg:pr-3">
            <div className="space-y-8">

              {/* Personal Information */}
              <section className="border border-[#DED7CB] bg-white p-6 sm:p-8">
                <div>
                  <h2 className="text-lg font-semibold text-[#292B25]">
                    Personal Information
                  </h2>

                  <p className="mt-1 text-sm text-[#77776F]">
                    Your registered account details.
                  </p>
                </div>

                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#77776F]">
                      <UserRound size={15} />
                      Full Name
                    </div>

                    <p className="mt-2 text-sm font-medium text-[#292B25]">
                      {user.name}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#77776F]">
                      <Mail size={15} />
                      Email Address
                    </div>

                    <p className="mt-2 break-all text-sm font-medium text-[#292B25]">
                      {user.email}
                    </p>
                  </div>
                </div>
              </section>

              {/* Edit Profile Accordion */}
              <section className="overflow-hidden border border-[#DED7CB] bg-white">
                <button
                  type="button"
                  onClick={() => toggleForm("edit")}
                  aria-expanded={activeForm === "edit"}
                  className="flex w-full items-center justify-between p-6 text-left transition hover:bg-[#FAF8F3]"
                >
                  <div>
                    <h2 className="font-semibold text-[#292B25]">
                      Edit Profile
                    </h2>

                    <p className="mt-1 text-sm text-[#77776F]">
                      Update your name and email address.
                    </p>
                  </div>

                  <ChevronRight
                    size={20}
                    className={`shrink-0 text-[#66734A] transition-transform ${
                      activeForm === "edit" ? "rotate-90" : ""
                    }`}
                  />
                </button>

                {activeForm === "edit" && (
                  <div className="border-t border-[#DED7CB] p-6">
                    <EditProfileForm />
                  </div>
                )}
              </section>

              {/* Change Password Accordion */}
              <section className="overflow-hidden border border-[#DED7CB] bg-white">
                <button
                  type="button"
                  onClick={() => toggleForm("password")}
                  aria-expanded={activeForm === "password"}
                  className="flex w-full items-center justify-between p-6 text-left transition hover:bg-[#FAF8F3]"
                >
                  <div>
                    <h2 className="font-semibold text-[#292B25]">
                      Change Password
                    </h2>

                    <p className="mt-1 text-sm text-[#77776F]">
                      Update your account password securely.
                    </p>
                  </div>

                  <ChevronRight
                    size={20}
                    className={`shrink-0 text-[#66734A] transition-transform ${
                      activeForm === "password" ? "rotate-90" : ""
                    }`}
                  />
                </button>

                {activeForm === "password" && (
                  <div className="border-t border-[#DED7CB] p-6">
                    <ChangePasswordForm />
                  </div>
                )}
              </section>
                {/* Deactivate Account Accordion */}
                <section className="overflow-hidden border border-red-200 bg-white">
                <button
                    type="button"
                    onClick={() => toggleForm("deactivate")}
                    aria-expanded={activeForm === "deactivate"}
                    className="flex w-full items-center justify-between p-6 text-left transition hover:bg-red-50"
                >
                    <div>
                    <h2 className="font-semibold text-red-600">
                        Deactivate Account
                    </h2>

                    <p className="mt-1 text-sm text-[#77776F]">
                        Deactivate your account and prevent future sign-ins.
                    </p>
                    </div>

                    <ChevronRight
                    size={20}
                    className={`shrink-0 text-red-500 transition-transform ${
                        activeForm === "deactivate" ? "rotate-90" : ""
                    }`}
                    />
                </button>

                {activeForm === "deactivate" && (
                    <div className="border-t border-red-200 p-6">
                    <DeactivateAccountForm />
                    </div>
                )}
                </section>
              {/* Account Navigation */}
              <section>
                <h2 className="mb-5 text-lg font-semibold text-[#292B25]">
                  Account Management
                </h2>

                <div className="space-y-3">
                  {accountLinks.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.title}
                        to={item.path}
                        className="flex items-center justify-between border border-[#DED7CB] bg-white p-5 transition hover:border-[#66734A]"
                      >
                        <div className="flex items-center gap-4">
                          <div className="grid size-11 shrink-0 place-items-center bg-[#EEF0E8] text-[#66734A]">
                            <Icon size={21} />
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-[#292B25]">
                              {item.title}
                            </h3>

                            <p className="mt-1 text-xs text-[#77776F]">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <ChevronRight
                          size={19}
                          className="text-[#77776F]"
                        />
                      </Link>
                    );
                  })}
                </div>
              </section>

            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ProfilePage;
