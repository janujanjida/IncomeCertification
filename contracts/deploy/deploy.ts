import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedIncomeCertification = await deploy("IncomeCertification", {
    from: deployer,
    log: true,
    waitConfirmations: 1,
  });

  console.log(`IncomeCertification contract: `, deployedIncomeCertification.address);
};
export default func;
func.id = "deploy_incomeCertification"; // id required to prevent reexecution
func.tags = ["IncomeCertification"];

