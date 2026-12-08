import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AdminKeyFormProps = {
    onSubmit: (key: string) => void;
};

const AdminKeyForm = ({ onSubmit }: AdminKeyFormProps) => {
    const inputId = useId();
    const [value, setValue] = useState("");
    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (value.trim()) onSubmit(value.trim());
    };
    return (
        <Card className="w-full max-w-md bg-white">
            <CardHeader>
                <CardTitle>Clé admin</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <Label htmlFor={inputId}>
                        Valeur de ADMIN_API_KEY du back (catalogue et features de référence)
                    </Label>
                    <Input
                        id={inputId}
                        type="password"
                        autoComplete="off"
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    />
                    <Button type="submit" disabled={!value.trim()}>
                        Ouvrir le lab
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
};

export default AdminKeyForm;
