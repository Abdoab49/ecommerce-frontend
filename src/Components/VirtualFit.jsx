
import React from "react";
import "./VirtualFit.css";

const VirtualFit = () => {
  return (
    <section className="virtualfit-container">
      <iframe
        src="/virtualfit.html"
        title="VirtualFit Spatial Try-On"
        className="virtualfit-frame"
        allow="fullscreen"
      />
    </section>
  );
};

export default VirtualFit;
