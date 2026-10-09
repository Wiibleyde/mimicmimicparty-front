import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";

import { Toaster, useToastManager } from "@/components/ui/toast";

function ShowToastButton() {
    const toast = useToastManager();

    function showToast() {
        const id = toast.add({
            title: "Event created",
            description: "Sunday, December 3 at 9:00 AM",
            actionProps: {
                children: "Undo",
                onClick() {
                    toast.close(id);
                },
            },
        });
    }

    return <Button onClick={showToast}>Show Toast</Button>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-xl font-bold">{title}</h2>
            <div className="flex flex-wrap items-start gap-4">{children}</div>
        </section>
    );
}

const Preview = () => {
    return (
        <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-10 p-8">
            <h1 className="text-3xl font-bold">All Components</h1>

            <div className="grid gap-10 md:grid-cols-2">
                <Section title="Avatar">
                    <Avatar>
                        <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                        <AvatarFallback>CN</AvatarFallback>
                    </Avatar>
                </Section>

                <Section title="Badge">
                    <Badge>Badge</Badge>
                </Section>

                <Section title="Button">
                    <Button>Button</Button>
                </Section>

                <Section title="Toast">
                    <Toaster>
                        <ShowToastButton />
                    </Toaster>
                </Section>

                <Section title="Input OTP">
                    <InputOTP maxLength={4} pattern={REGEXP_ONLY_DIGITS}>
                        <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                        </InputOTPGroup>
                    </InputOTP>
                </Section>

                <Section title="Dialog">
                    <Dialog>
                        <form>
                            <DialogTrigger render={<Button />}>Edit Profile</DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle>Edit profile</DialogTitle>
                                    <DialogDescription>
                                        Make changes to your profile here. Click save when
                                        you&apos;re done.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4">
                                    <div className="grid gap-3">
                                        <Label htmlFor="name-1">Name</Label>
                                        <Input
                                            id="name-1"
                                            name="name"
                                            defaultValue="Pedro Duarte"
                                        />
                                    </div>
                                    <div className="grid gap-3">
                                        <Label htmlFor="username-1">Username</Label>
                                        <Input
                                            id="username-1"
                                            name="username"
                                            defaultValue="@peduarte"
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <DialogClose render={<Button variant="neutral" />}>
                                        Cancel
                                    </DialogClose>
                                    <Button type="submit">Save changes</Button>
                                </DialogFooter>
                            </DialogContent>
                        </form>
                    </Dialog>
                </Section>

                <div className="md:col-span-2">
                    <Section title="Card">
                        <Card className="w-full max-w-sm">
                            <CardHeader>
                                <CardTitle>Login to your account</CardTitle>
                                <CardDescription>
                                    Enter your email below to login to your account
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form>
                                    <div className="flex flex-col gap-6">
                                        <div className="grid gap-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder="m@example.com"
                                                required
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <div className="flex items-center">
                                                <Label htmlFor="password">Password</Label>
                                                <a
                                                    href="#"
                                                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                                                >
                                                    Forgot your password?
                                                </a>
                                            </div>
                                            <Input id="password" type="password" required />
                                        </div>
                                    </div>
                                </form>
                            </CardContent>
                            <CardFooter className="flex-col gap-2">
                                <Button type="submit" className="w-full">
                                    Login
                                </Button>
                                <Button variant="neutral" className="w-full">
                                    Login with Google
                                </Button>
                                <div className="mt-4 text-center text-sm">
                                    Don&apos;t have an account?{" "}
                                    <a href="#" className="underline underline-offset-4">
                                        Sign up
                                    </a>
                                </div>
                            </CardFooter>
                        </Card>
                    </Section>
                </div>
            </div>
        </main>
    );
};

export default Preview;
