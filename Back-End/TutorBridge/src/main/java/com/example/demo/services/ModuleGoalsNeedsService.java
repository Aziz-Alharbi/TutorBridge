package com.example.demo.services;

import com.example.demo.models.GoalNeed;
import com.example.demo.models.ModuleGoalsNeeds;
import com.example.demo.repositories.ModuleGoalsNeedsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class ModuleGoalsNeedsService {
    private final ModuleGoalsNeedsRepository moduleGoalsNeedsRepository;

    @Autowired
    public ModuleGoalsNeedsService(ModuleGoalsNeedsRepository moduleGoalsNeedsRepository) {
        this.moduleGoalsNeedsRepository = moduleGoalsNeedsRepository;
    }

    public List<ModuleGoalsNeeds> getModuleGoalsNeeds(Long moduleId) {
        return moduleGoalsNeedsRepository.findByModuleId(moduleId);
    }

    public List<GoalNeed> getGoalsNeedsByModuleId(Long moduleId) {
        return moduleGoalsNeedsRepository.findGoalsNeedsByModuleId(moduleId);
    }

    public Optional<ModuleGoalsNeeds> getModuleGoalsNeedsById(Long id) {
        return moduleGoalsNeedsRepository.findById(id);
    }

    public ModuleGoalsNeeds saveModuleGoalsNeeds(ModuleGoalsNeeds moduleGoalsNeeds) {
        return moduleGoalsNeedsRepository.save(moduleGoalsNeeds);
    }

    @Transactional
    public ModuleGoalsNeeds addModuleGoalsNeeds(Long moduleId, Long goalNeedId) {
        ModuleGoalsNeeds moduleGoalsNeeds = new ModuleGoalsNeeds(moduleId, goalNeedId);
        return moduleGoalsNeedsRepository.save(moduleGoalsNeeds);
    }

    @Transactional
    public void deleteModuleGoalsNeeds(Long id) {
        moduleGoalsNeedsRepository.deleteById(id);
    }

    @Transactional
    public void deleteAllModuleGoalsNeeds(Long moduleId) {
        List<ModuleGoalsNeeds> moduleGoalsNeeds = moduleGoalsNeedsRepository.findByModuleId(moduleId);
        moduleGoalsNeedsRepository.deleteAll(moduleGoalsNeeds);
    }
}