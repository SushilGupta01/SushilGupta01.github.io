import { roles, type Role } from "../../data/routes";

export function RolePicker({ value, onChange, name }: { value: Role; onChange: (role: Role) => void; name: string }) {
  return (
    <fieldset>
      <legend className="sr-only">Role</legend>
      <div className="flex flex-wrap gap-x-7 gap-y-1">
        {roles.map((role) => (
          <label key={role} className="role type-heading">
            <input type="radio" name={name} value={role} checked={role === value} onChange={() => onChange(role)} className="sr-only" />
            <span>{role}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
