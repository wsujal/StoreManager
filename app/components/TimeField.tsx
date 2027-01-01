import { useEffect, useId, useRef, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5));

// Reads "9:30" or "09:30". Anything else counts as nothing selected.
function splitTime(value: string) {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  return match ? { hour: pad(Number(match[1])), minute: match[2] } : null;
}

interface TimeFieldProps {
  label: string;
  name: string;
  value: string;
  details?: string;
  error?: string;
}

// A text field with a "Choose time" button that opens an hour and minute picker.
// Typing still works, so any minute can be entered.
export default function TimeField({
  label,
  name,
  value,
  details,
  error,
}: TimeFieldProps) {
  // The create and edit forms are on one page, so each needs its own popover ID
  const popoverId = `time-picker-${useId().replace(/:/g, "")}`;
  const fieldRef = useRef<HTMLElementTagNameMap["s-text-field"]>(null);
  const [current, setCurrent] = useState(value);
  const selected = splitTime(current);

  // Keep the highlighted buttons in step with what is typed
  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;

    const handleInput = () => setCurrent(field.value);

    field.addEventListener("input", handleInput);
    return () => field.removeEventListener("input", handleInput);
  }, []);

  const pick = (hour: string, minute: string) => {
    const next = `${hour}:${minute}`;
    if (fieldRef.current) fieldRef.current.value = next;
    setCurrent(next);
  };

  return (
    <>
      <s-stack direction="block" gap="small-200">
        <s-text-field
          ref={fieldRef}
          label={label}
          name={name}
          placeholder="18:30"
          details={details}
          value={value}
          error={error}
        />

        {/* Not in the field's accessory slot: React 18 can leave that hidden */}
        <s-box>
          <s-button
            type="button"
            icon="clock"
            variant="secondary"
            commandFor={popoverId}
          >
            Choose time
          </s-button>
        </s-box>
      </s-stack>

      <s-popover id={popoverId}>
        <s-box padding="small" inlineSize="220px">
          <s-grid gridTemplateColumns="1fr 1fr" gap="small">
            <s-stack direction="block" gap="small">
              <s-text type="strong">Hour</s-text>
              <s-scroll-box blockSize="200px">
                <s-stack direction="block" gap="small-200">
                  {HOURS.map((hour) => (
                    <s-button
                      key={hour}
                      type="button"
                      variant={selected?.hour === hour ? "primary" : "tertiary"}
                      accessibilityLabel={`Hour ${hour}`}
                      onClick={() => pick(hour, selected?.minute ?? "00")}
                    >
                      {hour}
                    </s-button>
                  ))}
                </s-stack>
              </s-scroll-box>
            </s-stack>

            <s-stack direction="block" gap="small">
              <s-text type="strong">Minute</s-text>
              <s-scroll-box blockSize="200px">
                <s-stack direction="block" gap="small-200">
                  {MINUTES.map((minute) => (
                    // Picking a minute finishes the choice and closes the popover
                    <s-button
                      key={minute}
                      type="button"
                      variant={
                        selected?.minute === minute ? "primary" : "tertiary"
                      }
                      accessibilityLabel={`Minute ${minute}`}
                      command="--hide"
                      commandFor={popoverId}
                      onClick={() => pick(selected?.hour ?? "00", minute)}
                    >
                      {minute}
                    </s-button>
                  ))}
                </s-stack>
              </s-scroll-box>
            </s-stack>
          </s-grid>
        </s-box>
      </s-popover>
    </>
  );
}
