const AdminErrorText = ({ message }: { message: string }) => (
    <p role="alert" className="text-sm text-red-600">
        {message}
    </p>
);

export default AdminErrorText;
