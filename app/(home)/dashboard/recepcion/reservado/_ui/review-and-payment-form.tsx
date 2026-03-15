"use client";

import React from "react";
import { cn } from "@heroui/react";


export type ReviewAndPaymentFormProps = React.HTMLAttributes<HTMLDivElement>;

const ReviewAndPaymentForm = React.forwardRef<HTMLDivElement, ReviewAndPaymentFormProps>(
  ({ className, ...props }, ref) => {


    return (
      <>
        <div className="text-3xl font-bold leading-9 text-default-foreground">Finalizar reserva 😎</div>
        <div
          ref={ref}
          className={cn("grid grid-cols-12 flex-col gap-4 py-8", className)}
          {...props}
        >
          <div className="col-span-12">
            <div className="text-lg font-semibold">Resumen de la reserva</div>
          </div>
        </div>
      </>
    );
  },
);

ReviewAndPaymentForm.displayName = "ReviewAndPaymentForm";

export default ReviewAndPaymentForm;
