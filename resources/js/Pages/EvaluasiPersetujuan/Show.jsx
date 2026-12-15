import React from "react";
import { RuangEvaluasi } from "./Index";

export default function Show({ perencanaan }) {
    return <RuangEvaluasi perencanaan={[perencanaan]} />;
}