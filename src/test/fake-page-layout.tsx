type FakePageLayoutProps = { headerButtons?: React.ReactNode[]; children: React.ReactNode };

export default function FakePageLayout({ headerButtons, children }: FakePageLayoutProps) {
    return (
        <main>
            {headerButtons}
            {children}
        </main>
    );
}

export function FakeLeaveButton() {
    return <button type="button">Quitter</button>;
}
