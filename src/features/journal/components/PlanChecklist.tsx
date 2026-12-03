import { Link } from "react-router-dom";
import { practicePath } from "../../practices/practices";
import type { JournalPlan } from "../types";

type Props = { plan: JournalPlan; onToggle: (index: number) => void };

export default function PlanChecklist({ plan, onToggle }: Props) {
  const done = plan.steps.filter((step) => step.done).length;

  return (
    <>
      {plan.startHere && (
        <p className="why">
          <strong>Start here:</strong> {plan.startHere}
        </p>
      )}
      <div className="checklist">
        {plan.steps.map((step, index) => (
          // Ticks are kept by position, and a changed list simply redraws
          <button
            key={index}
            type="button"
            className={step.done ? "check-item checked" : "check-item"}
            aria-pressed={!!step.done}
            onClick={() => onToggle(index)}
          >
            <div className="check-box">{step.done ? "✓" : ""}</div>
            <div>
              {step.task}
              {step.pomodoros > 0 && ` · ${step.pomodoros} × 25 min`}
              <div className="why">{step.why}</div>
            </div>
          </button>
        ))}
      </div>
      <p className="why" role="status">
        {done} of {plan.steps.length} done
      </p>
      <Link className="btn" to={practicePath("pomodoro")}>
        Start a focus session
      </Link>
    </>
  );
}
