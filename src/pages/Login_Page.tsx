import LoginHero from "../components/Login/LoginHero";
import LoginForm from "../components/Login/LoginForm";


const LoginPage = () => {
  return (
    <div className="min-h-screen flex">
      <LoginHero />
      <LoginForm />
    </div>
  );
};

export default LoginPage;