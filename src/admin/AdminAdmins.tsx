import { useEffect, useState } from "react";
import { Check, Copy, Link2, Loader2, Trash2, UserPlus } from "lucide-react";
import { Navigate } from "react-router-dom";
import { PageLoader } from "../components/ui/PageLoader";
import { useAuth } from "../lib/AuthContext";
import {
  inviteAdmin,
  listAdmins,
  removeAdmin,
  type AdminAccount,
} from "../lib/admins";
import {
  AdminButton,
  Field,
  IconButton,
  Input,
  PageHeader,
  Section,
} from "./components/ui";

const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong.";

function statusText(admin: AdminAccount): string {
  if (!admin.ready) return "Has not finished setting up";
  if (!admin.lastSignInAt) return "Never signed in";
  const date = new Date(admin.lastSignInAt).toLocaleDateString(undefined, {
    dateStyle: "medium",
  });
  return `Last signed in ${date}`;
}

/** The one-time link, shown once: it cannot be looked up again later. */
function SetupLink({ email, link }: { email: string; link: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div role="status" className="mt-6 rounded-md bg-royal/10 p-5">
      <p className="break-words font-medium text-navy">
        Send this link to {email}
      </p>
      <p className="mt-1 max-w-prose text-sm text-slate-700">
        They use it to choose their password. It works once, expires in an hour
        and is not emailed for you. Anyone who has it can open the account, so
        send it privately.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Input
          readOnly
          value={link}
          aria-label="Setup link"
          onFocus={(e) => e.target.select()}
        />
        <AdminButton onClick={copy}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? "Copied" : "Copy link"}
        </AdminButton>
      </div>
    </div>
  );
}

function ManageAdmins() {
  const [admins, setAdmins] = useState<AdminAccount[] | null>(null);
  const [email, setEmail] = useState("");
  const [invite, setInvite] = useState<{ email: string; link: string } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    listAdmins()
      .then((list) => mounted && setAdmins(list))
      .catch((e) => mounted && setError(errorText(e)));
    return () => {
      mounted = false;
    };
  }, []);

  /** Run one change, then show the list as the database now has it. */
  const run = async (change: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setInvite(null);
    try {
      await change();
    } catch (e) {
      setError(errorText(e));
    }
    try {
      setAdmins(await listAdmins());
    } catch (e) {
      setError((prev) => prev ?? errorText(e));
    }
    setBusy(false);
  };

  const sendInvite = (address: string) =>
    run(async () => {
      const link = await inviteAdmin(address);
      setInvite({ email: address, link });
      setEmail("");
    });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (admins?.some((a) => a.email.toLowerCase() === address)) {
      setError("This person is already an admin.");
      return;
    }
    void sendInvite(address);
  };

  const handleReset = (admin: AdminAccount) => {
    if (
      window.confirm(
        `Create a new setup link for ${admin.email}? Their current password and authenticator app stop working at once.`,
      )
    ) {
      void sendInvite(admin.email);
    }
  };

  const handleRemove = (admin: AdminAccount) => {
    if (
      window.confirm(
        `Remove ${admin.email}? They are signed out and lose access at once. What they added to the site stays.`,
      )
    ) {
      void run(() => removeAdmin(admin.id));
    }
  };

  return (
    <>
      <PageHeader
        title="Admins"
        description="People who can edit this website. Only you, the owner, can see this page."
        error={error}
      />

      <Section title="Add an admin" className="mt-6">
        <form
          onSubmit={handleAdd}
          className="flex max-w-xl flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <Field label="Email">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={254}
                autoComplete="off"
              />
            </Field>
          </div>
          <AdminButton type="submit" disabled={busy || !admins}>
            {busy ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <UserPlus size={16} />
            )}
            Add admin
          </AdminButton>
        </form>
        <p className="mt-3 max-w-prose text-sm text-slate-600">
          Admins can edit all content, images, events and articles, and read
          messages. They cannot add or remove admins, or change your account.
        </p>
        {invite && <SetupLink key={invite.link} {...invite} />}
      </Section>

      <Section title="Who has access" className="mt-10">
        {admins ? (
          <ul className="divide-y divide-navy/10 border-y border-navy/15">
            {admins.map((admin) => (
              <li key={admin.id} className="flex items-center gap-2 py-4">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium text-navy">
                    {admin.email}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {admin.isOwner ? "Owner" : statusText(admin)}
                  </p>
                </div>
                {!admin.isOwner && (
                  <>
                    <IconButton
                      icon={Link2}
                      label={`New setup link for ${admin.email}`}
                      disabled={busy}
                      onClick={() => handleReset(admin)}
                    />
                    <IconButton
                      icon={Trash2}
                      label={`Remove ${admin.email}`}
                      danger
                      disabled={busy}
                      onClick={() => handleRemove(admin)}
                    />
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          !error && <PageLoader variant="inline" />
        )}
      </Section>
    </>
  );
}

export function AdminAdmins() {
  const { user } = useAuth();
  return user?.isOwner ? <ManageAdmins /> : <Navigate to="/admin" replace />;
}
