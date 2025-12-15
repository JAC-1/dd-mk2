import AnimatedText from "@/components/ui/animated-text";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { getRoleHomePath } from "@/lib/auth/role-home";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Home() {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();

    if (authData?.user) {
        const role = authData.user.user_metadata?.role as string | undefined;
        redirect(getRoleHomePath(role));
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Help button in top right */}
            <div className="absolute top-4 right-4">
                <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    Help
                </button>
            </div>

            {/* Centered main content */}
            <div className="flex-1 flex items-center justify-center">
                <div className="container mx-auto px-6 text-center">
                    <AnimatedText
                        text="Dream Docs"
                        as="h1"
                        className="text-6xl font-bold mb-4"
                        delay={0}
                    />
                    <AnimatedText
                        text="Secure document management for educational institutions"
                        as="p"
                        className="text-xl text-muted-foreground mb-8"
                        delay={0.5}
                    />
                    <Link href="/auth/login">
                        <Card className="cursor-pointer hover:shadow-md transition-shadow max-w-xs mx-auto">
                            <CardHeader className="text-center">
                                <CardTitle className="text-lg">
                                    Login / ログイン
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    </Link>
                </div>
            </div>

            {/* Footer with copyright */}
            <footer className="w-full text-center py-8 text-sm text-muted-foreground">
                <p>
                    &copy; {new Date().getFullYear()} Dream Docs. All rights
                    reserved.
                </p>
            </footer>
        </div>
    );
}
