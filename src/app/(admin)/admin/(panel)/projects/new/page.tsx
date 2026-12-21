import { ProjectForm } from "@/components/admin/project-form";

export default function NewProjectPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-text-primary">
        Yeni Proje
      </h1>
      <div className="mt-6">
        <ProjectForm />
      </div>
    </div>
  );
}
