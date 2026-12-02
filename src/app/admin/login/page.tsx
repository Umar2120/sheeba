import LoginForm from "./login-form";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath =
    next && /^\/admin(?:\/|$)/.test(next) && next !== "/admin/login"
      ? next
      : "/admin";

  return <LoginForm nextPath={nextPath} />;
}
