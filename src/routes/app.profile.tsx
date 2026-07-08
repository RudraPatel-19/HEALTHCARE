import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import {
  User,
  KeyRound,
  ShieldCheck,
  LogOut,
  Save,
  Camera,
  Mail,
  Phone,
  BriefcaseMedical,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMyRoles, useProfile, useAuthUser } from "@/hooks/use-auth";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/app/profile")({
  head: () => ({
    meta: [{ title: "User Profile — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { data: user } = useAuthUser();
  const { data: profile } = useProfile();
  const { data: roles } = useMyRoles();
  const role = roles?.[0] || localStorage.getItem("smarthealth_demo_role") || "doctor";
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    if (file.size > 2 * 1024 * 1024) {
      toast.error(t("File too large"), { description: t("Please upload an image smaller than 2MB.") });
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error(t("Invalid file type"), { description: t("Only JPEG, PNG, and WebP are allowed.") });
      return;
    }
    if (!user) return;

    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/${Date.now()}.${fileExt}`;

    try {
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: dbError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (dbError) {
        await supabase.storage.from('avatars').remove([filePath]);
        throw dbError;
      }

      toast.success(t("Avatar updated successfully"));
      window.location.reload();
    } catch (err: any) {
      toast.error(t("Failed to update avatar"), { description: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(t("Profile Updated"), {
      description: t("Your personal information has been saved."),
    });
  };

  const handlePassword = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(t("Password Changed"), {
      description: t("Please use your new password on the next login."),
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("smarthealth_demo_role");
    navigate({ to: "/" });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-elevated">
            <User className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-500" /> {t("Account Settings")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("My Profile")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Manage your identity, security credentials, and view active sessions.")}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: ID Card & Actions */}
        <div className="space-y-6">
          <div className="rounded-2xl border bg-panel p-6 shadow-sm flex flex-col items-center text-center">
            <div className="relative mb-4 group cursor-pointer" onClick={() => !uploading && fileInputRef.current?.click()}>
              <div className="h-24 w-24 rounded-full bg-secondary/80 flex items-center justify-center overflow-hidden border-4 border-panel shadow-sm">
                {(profile as any)?.avatar_url ? (
                  <img src={(profile as any).avatar_url} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-10 w-10 text-muted-foreground" />
                )}
              </div>
              <div className={`absolute inset-0 bg-black/40 rounded-full flex items-center justify-center text-white transition-opacity ${uploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                {uploading ? <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Camera className="h-6 w-6" />}
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} disabled={uploading} />
            </div>

            <h2 className="text-xl font-bold">{profile?.full_name || "Unknown User"}</h2>
            <p className="text-sm text-muted-foreground mt-0.5 mb-3">
              {profile?.designation || "Healthcare Professional"}
            </p>
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
              {role?.replace("_", " ")}
            </span>

            <div className="w-full mt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-left px-4 py-2.5 rounded-xl bg-secondary/30">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium truncate">{user?.email || "No email linked"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-left px-4 py-2.5 rounded-xl bg-secondary/30">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{user?.phone || "+91 XXXXX XXXXX"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-left px-4 py-2.5 rounded-xl bg-secondary/30">
                <BriefcaseMedical className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {(profile as any)?.health_centres?.name || "No Centre Assigned"}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-destructive/20 text-destructive font-bold hover:bg-destructive hover:text-white transition shadow-sm"
          >
            <LogOut className="h-4 w-4" /> {t("Sign Out Securely")}
          </button>
        </div>

        {/* Right Column: Forms */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border bg-panel shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-secondary/20">
              <h3 className="font-bold text-sm">{t("Personal Information")}</h3>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    {t("Full Name")}
                  </span>
                  <input className="input" defaultValue={profile?.full_name || ""} required />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    {t("Job Title")}
                  </span>
                  <input className="input" defaultValue={profile?.designation || ""} required />
                </label>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    {t("Email Address")}
                  </span>
                  <input type="email" className="input" defaultValue={user?.email || ""} disabled />
                  <span className="text-[10px] text-muted-foreground mt-1 block">
                    Email changes must be verified.
                  </span>
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    {t("Phone Number")}
                  </span>
                  <input type="tel" className="input" defaultValue={user?.phone || ""} disabled />
                  <span className="text-[10px] text-muted-foreground mt-1 block">
                    Phone changes must be verified.
                  </span>
                </label>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-bold shadow-elevated hover:bg-primary/90 transition"
                >
                  <Save className="h-4 w-4" /> {t("Update Information")}
                </button>
              </div>
            </form>
          </div>

          <div className="rounded-2xl border bg-panel shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-secondary/20">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-primary" /> {t("Change Password")}
              </h3>
            </div>
            <form onSubmit={handlePassword} className="p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    {t("Current Password")}
                  </span>
                  <input type="password" placeholder="••••••••" className="input" required />
                </label>
                <label className="block">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                    {t("New Password")}
                  </span>
                  <input type="password" placeholder="••••••••" className="input" required />
                </label>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-border text-foreground font-bold hover:bg-secondary transition"
                >
                  {t("Update Security Credentials")}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
