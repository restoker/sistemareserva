"use client";

import React, { useState } from "react";
import { cn } from "@heroui/react";


export type ReviewAndPaymentFormProps = React.HTMLAttributes<HTMLDivElement>;

const ReviewAndPaymentForm = React.forwardRef<HTMLDivElement, ReviewAndPaymentFormProps>(
  ({ className, ...props }, ref) => {


    return (
      <>
        <div className="text-3xl font-bold leading-9 text-default-foreground">Review & Payment</div>
        <div
          ref={ref}
          className={cn("flex grid grid-cols-12 flex-col gap-4 py-8", className)}
          {...props}
        >

        </div>
      </>
    );
  },
);

ReviewAndPaymentForm.displayName = "ReviewAndPaymentForm";

export default ReviewAndPaymentForm;
