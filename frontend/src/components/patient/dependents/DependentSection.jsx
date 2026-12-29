import { useState } from "react";
import Dependent_page from "./Dependent_page"
import Empty_dep_page from "./Empty_dep_page"

const DependentSection = ({ dependents, onViewProfile }) => {

       if (dependents && dependents.length > 0) {
              return (<Dependent_page dependents={dependents} onViewProfile={onViewProfile} />);

       } else {
              return (<Empty_dep_page />);

       }

};
export default DependentSection;